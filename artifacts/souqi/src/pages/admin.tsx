import { useState } from 'react';
import { useListAllDesigns, getListAllDesignsQueryKey, useApproveDesign, useRejectDesign, useListOrders, getListOrdersQueryKey, useUpdateOrderStatus } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryClient } from '@tanstack/react-query';
import { Check, X, ShieldAlert, Package } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AdminDashboard() {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const queryClient = useQueryClient();

  const { data: designs, isLoading: loadingDesigns } = useListAllDesigns(
    { status: 'pending' },
    { query: { enabled: isAuthenticated, queryKey: getListAllDesignsQueryKey({ status: 'pending' }) } }
  );

  const { data: orders, isLoading: loadingOrders } = useListOrders(
    {},
    { query: { enabled: isAuthenticated, queryKey: getListOrdersQueryKey({}) } }
  );

  const approveDesign = useApproveDesign();
  const rejectDesign = useRejectDesign();
  const updateOrder = useUpdateOrderStatus();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsAuthenticated(true);
    } else {
      toast.error('كلمة المرور غير صحيحة');
    }
  };

  const handleApprove = (id: number) => {
    approveDesign.mutate({ id }, {
      onSuccess: () => {
        toast.success('تم قبول التصميم');
        queryClient.invalidateQueries({ queryKey: getListAllDesignsQueryKey({ status: 'pending' }) });
      }
    });
  };

  const handleReject = (id: number) => {
    rejectDesign.mutate({ id, data: { reason: 'مرفوض من طرف الإدارة' } }, {
      onSuccess: () => {
        toast.success('تم رفض التصميم');
        queryClient.invalidateQueries({ queryKey: getListAllDesignsQueryKey({ status: 'pending' }) });
      }
    });
  };

  const handleUpdateStatus = (id: number, status: string) => {
    updateOrder.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast.success('تم تحديث حالة الطلب');
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey({}) });
      }
    });
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="outline">قيد الانتظار</Badge>;
      case 'processing': return <Badge variant="secondary">قيد التجهيز</Badge>;
      case 'shipped': return <Badge variant="default" className="bg-blue-500">تم الشحن</Badge>;
      case 'delivered': return <Badge className="bg-green-500">تم التوصيل</Badge>;
      case 'cancelled': return <Badge variant="destructive">ملغي</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-sm border-destructive/20 shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <CardTitle>لوحة الإدارة</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input 
                type="password" 
                placeholder="كلمة المرور" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                dir="ltr"
                className="text-center"
              />
              <Button type="submit" className="w-full" data-testid="btn-admin-login">الدخول</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <ShieldAlert className="w-8 h-8 text-primary" /> لوحة الإدارة
      </h1>
      
      <Tabs defaultValue="designs" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="designs" data-testid="tab-admin-designs">
            التصاميم
            {designs && designs.length > 0 && <Badge variant="destructive" className="mr-2 px-1 py-0 text-[10px]">{designs.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="orders" data-testid="tab-admin-orders">الطلبات</TabsTrigger>
        </TabsList>
        
        <TabsContent value="designs">
          <Card>
            <CardHeader>
              <CardTitle>التصاميم قيد المراجعة</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDesigns ? (
                <div className="space-y-4">
                  <Skeleton className="w-full h-24" />
                  <Skeleton className="w-full h-24" />
                </div>
              ) : designs && designs.length > 0 ? (
                <div className="divide-y border rounded-lg">
                  {designs.map(design => (
                    <div key={design.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-20 h-20 bg-muted rounded overflow-hidden flex-shrink-0">
                          <img src={design.image_url} alt={design.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{design.title}</h4>
                          <p className="text-sm text-muted-foreground">بواسطة: {design.seller_name}</p>
                          <p className="text-xs mt-1 text-primary font-medium">سعر المصمم: {design.seller_price} درهم</p>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button 
                          variant="outline" 
                          className="flex-1 sm:flex-none text-green-600 border-green-600/20 hover:bg-green-600/10"
                          onClick={() => handleApprove(design.id)}
                          disabled={approveDesign.isPending || rejectDesign.isPending}
                          data-testid={`btn-approve-${design.id}`}
                        >
                          <Check className="w-4 h-4 ml-1" /> قبول
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 sm:flex-none text-red-600 border-red-600/20 hover:bg-red-600/10"
                          onClick={() => handleReject(design.id)}
                          disabled={approveDesign.isPending || rejectDesign.isPending}
                          data-testid={`btn-reject-${design.id}`}
                        >
                          <X className="w-4 h-4 ml-1" /> رفض
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  لا توجد تصاميم قيد المراجعة حاليا
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>كل الطلبات</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingOrders ? (
                <div className="space-y-4">
                  <Skeleton className="w-full h-24" />
                  <Skeleton className="w-full h-24" />
                </div>
              ) : orders && orders.length > 0 ? (
                <div className="divide-y border rounded-lg">
                  {orders.map(order => (
                    <div key={order.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="w-full sm:w-auto">
                        <div className="flex items-center gap-2 mb-1">
                          <Package className="w-5 h-5 text-muted-foreground" />
                          <h4 className="font-bold">طلب #{order.id}</h4>
                          {getOrderStatusBadge(order.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">تاريخ: {new Date(order.created_at).toLocaleDateString('ar-MA')}</p>
                        <p className="text-sm font-medium mt-1">المجموع: {order.total_price + order.shipping_fee} درهم</p>
                      </div>
                      
                      <div className="w-full sm:w-auto">
                        <Select 
                          defaultValue={order.status} 
                          onValueChange={(val) => handleUpdateStatus(order.id, val)}
                        >
                          <SelectTrigger className="w-full sm:w-[180px]" data-testid={`select-status-${order.id}`}>
                            <SelectValue placeholder="تحديث الحالة" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">قيد الانتظار</SelectItem>
                            <SelectItem value="processing">قيد التجهيز</SelectItem>
                            <SelectItem value="shipped">تم الشحن</SelectItem>
                            <SelectItem value="delivered">تم التوصيل</SelectItem>
                            <SelectItem value="cancelled">إلغاء</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  لا توجد طلبات حاليا
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
