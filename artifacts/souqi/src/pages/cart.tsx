import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Trash2 } from 'lucide-react';
import { Link } from 'wouter';

export default function Cart() {
  const { items, removeItem, total } = useCart();
  const shipping = 30;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-foreground">سلة المشتريات</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
          <h3 className="text-xl font-medium text-muted-foreground mb-4">السلة فارغة حاليا</h3>
          <Link href="/">
            <Button size="lg" data-testid="btn-shop-now">تسوق الآن</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <Card key={index} className="overflow-hidden">
                <CardContent className="p-4 flex gap-4">
                  <div className="w-24 h-24 bg-muted rounded-md overflow-hidden flex-shrink-0">
                    <img src={item.design.image_url} alt={item.design.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-lg">{item.design.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.product_type} - {item.size} - {item.color}
                      </p>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <div className="font-bold text-primary">
                        {(item.design.base_price + item.design.seller_price) * item.quantity} درهم
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm">الكمية: {item.quantity}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => removeItem(index)}
                          data-testid={`btn-remove-item-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>ملخص الطلب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المجموع الفرعي</span>
                  <span>{total} درهم</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">تكلفة التوصيل</span>
                  <span>{shipping} درهم</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>المجموع الإجمالي</span>
                  <span className="text-primary">{total + shipping} درهم</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full relative opacity-70 cursor-not-allowed" size="lg" disabled data-testid="btn-checkout-disabled">
                  الدفع قادم قريبا
                  <span className="absolute -top-3 -right-3 bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-full border border-border">قريبا</span>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
