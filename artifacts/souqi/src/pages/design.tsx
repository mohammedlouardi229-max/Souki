import { useState } from 'react';
import { useParams } from 'wouter';
import { useGetDesign, getGetDesignQueryKey, useListReviews, getListReviewsQueryKey } from '@workspace/api-client-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Star, ShoppingCart, User } from 'lucide-react';
import { toast } from 'sonner';

export default function DesignPage() {
  const params = useParams();
  const id = parseInt(params.id || '0');
  
  const { data: design, isLoading: isLoadingDesign } = useGetDesign(id, { 
    query: { enabled: !!id, queryKey: getGetDesignQueryKey(id) } 
  });
  
  const { data: reviews, isLoading: isLoadingReviews } = useListReviews(id, {
    query: { enabled: !!id, queryKey: getListReviewsQueryKey(id) }
  });

  const { addItem } = useCart();

  const [productType, setProductType] = useState('tshirt');
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('أبيض');
  const [quantity, setQuantity] = useState(1);

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const colors = ['أبيض', 'أسود', 'رمادي', 'أزرق'];

  const handleAddToCart = () => {
    if (!design) return;
    addItem({
      design,
      product_type: productType,
      size,
      color,
      quantity
    });
    toast.success('تمت الإضافة إلى السلة بنجاح');
  };

  if (isLoadingDesign) {
    return (
      <div className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-12">
        <Skeleton className="w-full aspect-square rounded-xl" />
        <div className="space-y-6">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-8 w-1/2" />
          <div className="space-y-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (!design) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">لم يتم العثور على التصميم</h2>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {/* Mockup Preview */}
        <div className="relative aspect-square bg-muted rounded-xl overflow-hidden flex items-center justify-center border border-border/50">
          <img src={design.image_url} alt={design.title} className="w-2/3 h-2/3 object-contain z-10 drop-shadow-xl" />
          <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center mix-blend-multiply pointer-events-none"></div>
        </div>

        {/* Product Details */}
        <div className="space-y-8 flex flex-col justify-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 text-foreground">{design.title}</h1>
            <div className="flex items-center gap-4 text-muted-foreground mb-4">
              <span className="flex items-center gap-1 font-medium text-foreground">
                <User className="w-4 h-4" /> {design.seller_name}
              </span>
              {design.rating && design.rating > 0 && (
                <span className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-amber-500 mr-1" />
                  {design.rating.toFixed(1)} ({design.review_count})
                </span>
              )}
            </div>
            <div className="text-3xl font-bold text-primary">
              {design.base_price + design.seller_price} درهم
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">نوع المنتج</label>
              <div className="flex flex-wrap gap-2">
                {['tshirt', 'hoodie', 'mug'].filter(t => design.product_types.includes(t) || t === 'tshirt').map((type) => (
                  <Button
                    key={type}
                    variant={productType === type ? "default" : "outline"}
                    onClick={() => setProductType(type)}
                    className="flex-1"
                    data-testid={`select-type-${type}`}
                  >
                    {type === 'tshirt' ? 'تيشرت' : type === 'hoodie' ? 'هودي' : 'كوب'}
                  </Button>
                ))}
              </div>
            </div>

            {productType !== 'mug' && (
              <div>
                <label className="block text-sm font-medium mb-2">المقاس</label>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <Button
                      key={s}
                      variant={size === s ? "default" : "outline"}
                      onClick={() => setSize(s)}
                      className="w-12 h-12 p-0"
                      data-testid={`select-size-${s}`}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">اللون</label>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <Button
                    key={c}
                    variant={color === c ? "default" : "outline"}
                    onClick={() => setColor(c)}
                    data-testid={`select-color-${c}`}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">الكمية</label>
              <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} data-testid="btn-decrease">-</Button>
                <span className="font-bold text-lg w-8 text-center">{quantity}</span>
                <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)} data-testid="btn-increase">+</Button>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button className="flex-1" size="lg" onClick={handleAddToCart} data-testid="btn-buy-now">
              اشتري دابا
            </Button>
            <Button variant="outline" size="lg" className="flex-1" onClick={handleAddToCart} data-testid="btn-add-cart">
              <ShoppingCart className="w-5 h-5 ml-2" /> ضيف للسلة
            </Button>
          </div>
          
          {design.description && (
            <div className="pt-6 border-t border-border">
              <h3 className="font-bold mb-2">وصف التصميم</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{design.description}</p>
            </div>
          )}
          
          {design.tags && design.tags.length > 0 && (
             <div className="flex flex-wrap gap-2">
               {design.tags.map(tag => (
                 <Badge key={tag} variant="secondary" className="font-normal">{tag}</Badge>
               ))}
             </div>
          )}
        </div>
      </div>

      <Separator className="my-12" />

      {/* Reviews Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6">آراء العملاء</h2>
        {isLoadingReviews ? (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : reviews && reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviews.map((review) => (
              <div key={review.id} className="p-4 border border-border rounded-lg bg-card">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold">{review.user_name}</span>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-muted'}`} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-muted-foreground text-sm">{review.comment}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-muted/20 rounded-lg">
            <p className="text-muted-foreground">لا توجد تقييمات حتى الآن. كن أول من يقيّم هذا المنتج!</p>
          </div>
        )}
      </section>
    </div>
  );
}
