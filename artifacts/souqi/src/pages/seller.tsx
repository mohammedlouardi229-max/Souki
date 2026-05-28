import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { supabase } from '@/lib/supabase';
import { useListSellerDesigns, getListSellerDesignsQueryKey, useGetSellerStats, getGetSellerStatsQueryKey, useCreateDesign } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { User, LogOut, Upload, Image as ImageIcon, CheckCircle, Clock, XCircle, DollarSign, Package } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export default function SellerDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Upload Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [tags, setTags] = useState('');
  const [sellerPrice, setSellerPrice] = useState(20);
  const [productTypes, setProductTypes] = useState<string[]>(['tshirt']);

  const createDesign = useCreateDesign();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        setLocation('/login');
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
      } else {
        setLocation('/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [setLocation]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setLocation('/');
  };

  const sellerId = user?.id || '';

  const { data: designs, isLoading: loadingDesigns } = useListSellerDesigns(
    { seller_id: sellerId },
    { query: { enabled: !!sellerId, queryKey: getListSellerDesignsQueryKey({ seller_id: sellerId }) } }
  );

  const { data: stats, isLoading: loadingStats } = useGetSellerStats(
    { seller_id: sellerId },
    { query: { enabled: !!sellerId, queryKey: getGetSellerStatsQueryKey({ seller_id: sellerId }) } }
  );

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !imageUrl) {
      toast.error('المرجو إدخال عنوان ورابط الصورة');
      return;
    }

    createDesign.mutate({
      data: {
        title,
        description,
        image_url: imageUrl,
        seller_id: user.id,
        seller_name: user.user_metadata?.full_name || 'مصمم',
        seller_avatar: user.user_metadata?.avatar_url,
        product_types: productTypes,
        seller_price: Number(sellerPrice),
        tags: tags.split(',').map(t => t.trim()).filter(Boolean)
      }
    }, {
      onSuccess: () => {
        toast.success('تم رفع التصميم بنجاح وهو قيد المراجعة');
        setTitle('');
        setDescription('');
        setImageUrl('');
        setTags('');
        queryClient.invalidateQueries({ queryKey: getListSellerDesignsQueryKey({ seller_id: sellerId }) });
      },
      onError: () => {
        toast.error('حدث خطأ أثناء رفع التصميم');
      }
    });
  };

  const toggleProductType = (type: string) => {
    setProductTypes(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="w-3 h-3 ml-1"/> مقبول</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 ml-1"/> مرفوض</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 ml-1"/> قيد المراجعة</Badge>;
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Skeleton className="w-32 h-8" /></div>;
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">لوحة المصمم</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-2">
            <User className="w-4 h-4" /> مرحبا، {user.user_metadata?.full_name || user.email}
          </p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/20" data-testid="btn-logout">
          <LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/10 text-primary rounded-full">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">الأرباح الإجمالية</p>
              <h3 className="text-2xl font-bold">{loadingStats ? <Skeleton className="w-16 h-8" /> : `${stats?.total_earnings || 0} درهم`}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-full">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">المبيعات</p>
              <h3 className="text-2xl font-bold">{loadingStats ? <Skeleton className="w-16 h-8" /> : stats?.total_sales || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-full">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium mb-1">التصاميم</p>
              <h3 className="text-2xl font-bold">{loadingStats ? <Skeleton className="w-16 h-8" /> : stats?.designs_count || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="designs" className="w-full">
        <TabsList className="mb-8 p-1 bg-muted/50 rounded-lg">
          <TabsTrigger value="designs" className="rounded-md" data-testid="tab-designs">تصاميمي</TabsTrigger>
          <TabsTrigger value="upload" className="rounded-md" data-testid="tab-upload">رفع تصميم جديد</TabsTrigger>
        </TabsList>
        
        <TabsContent value="designs">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>إدارة التصاميم</CardTitle>
              <CardDescription>قائمة بجميع تصاميمك وحالتها الحالية</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDesigns ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="w-full h-20" />)}
                </div>
              ) : designs && designs.length > 0 ? (
                <div className="divide-y border border-border rounded-lg overflow-hidden">
                  {designs.map(design => (
                    <div key={design.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-muted rounded overflow-hidden">
                          <img src={design.image_url} alt={design.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground">{design.title}</h4>
                          <p className="text-sm text-muted-foreground">{design.sales_count || 0} مبيعات • {design.seller_price} درهم ربح</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {getStatusBadge(design.status)}
                        <span className="text-xs text-muted-foreground">{new Date(design.created_at).toLocaleDateString('ar-MA')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">لا توجد تصاميم بعد</h3>
                  <p className="text-muted-foreground mb-4">ابدأ برفع أول تصميم لك لتبدأ في جني الأرباح</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="upload">
          <Card className="border-border/50 max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>رفع تصميم جديد</CardTitle>
              <CardDescription>أضف تفاصيل تصميمك لرفعه للمراجعة</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="image_url">رابط الصورة (PNG بخلفية شفافة)</Label>
                  <Input 
                    id="image_url" 
                    placeholder="https://example.com/image.png" 
                    value={imageUrl} 
                    onChange={e => setImageUrl(e.target.value)} 
                    required
                    dir="ltr"
                    className="text-left"
                  />
                  {imageUrl && (
                    <div className="mt-4 p-4 border border-dashed rounded-lg flex justify-center bg-muted/20">
                      <img src={imageUrl} alt="Preview" className="max-h-48 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="title">عنوان التصميم</Label>
                  <Input 
                    id="title" 
                    placeholder="مثال: تيشرت مغربي أصيل" 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">وصف التصميم (اختياري)</Label>
                  <Textarea 
                    id="description" 
                    placeholder="اشرح الفكرة وراء هذا التصميم..." 
                    value={description} 
                    onChange={e => setDescription(e.target.value)} 
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>أنواع المنتجات المدعومة</Label>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox id="type-tshirt" checked={productTypes.includes('tshirt')} onCheckedChange={() => toggleProductType('tshirt')} />
                      <label htmlFor="type-tshirt" className="text-sm font-medium leading-none cursor-pointer">تيشرت</label>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox id="type-hoodie" checked={productTypes.includes('hoodie')} onCheckedChange={() => toggleProductType('hoodie')} />
                      <label htmlFor="type-hoodie" className="text-sm font-medium leading-none cursor-pointer">هودي</label>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox id="type-mug" checked={productTypes.includes('mug')} onCheckedChange={() => toggleProductType('mug')} />
                      <label htmlFor="type-mug" className="text-sm font-medium leading-none cursor-pointer">كوب</label>
                    </div>
                  </div>
                  {productTypes.length === 0 && <p className="text-xs text-destructive mt-1">يجب اختيار منتج واحد على الأقل</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="tags">الكلمات الدلالية (Tags)</Label>
                  <Input 
                    id="tags" 
                    placeholder="مثال: مغرب، دارجة، فن، تقليدي (افصل بينها بفاصلة)" 
                    value={tags} 
                    onChange={e => setTags(e.target.value)} 
                  />
                </div>
                
                <div className="space-y-2 p-4 bg-muted/30 rounded-lg border border-border">
                  <Label htmlFor="price" className="text-primary font-bold">ربحك عن كل مبيعة (درهم)</Label>
                  <div className="flex items-center gap-4 mt-2">
                    <Input 
                      id="price" 
                      type="number" 
                      min="5" 
                      max="100" 
                      value={sellerPrice} 
                      onChange={e => setSellerPrice(Number(e.target.value))} 
                      required
                      className="w-32 font-bold"
                    />
                    <div className="text-sm text-muted-foreground">
                      السعر الأساسي للتيشرت: 100 درهم<br/>
                      السعر النهائي للزبون: <span className="font-bold text-foreground">{100 + sellerPrice} درهم</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">عمولة المنصة 20٪ تقتطع من الربح الإضافي.</p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={createDesign.isPending || productTypes.length === 0}
                  data-testid="btn-submit-design"
                >
                  {createDesign.isPending ? 'جاري الرفع...' : 'رفع التصميم للمراجعة'}
                  {!createDesign.isPending && <Upload className="w-4 h-4 mr-2" />}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
