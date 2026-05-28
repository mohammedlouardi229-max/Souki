import { useState } from 'react';
import { Link } from 'wouter';
import { useListTopSellingDesigns, getListTopSellingDesignsQueryKey } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Shirt, Coffee, Star } from 'lucide-react';

export default function Home() {
  const [filter, setFilter] = useState<string | null>(null);
  
  const { data: designs, isLoading } = useListTopSellingDesigns(
    { limit: 20 },
    { query: { queryKey: getListTopSellingDesignsQueryKey({ limit: 20 }) } }
  );

  const filteredDesigns = filter 
    ? designs?.filter(d => d.product_types.includes(filter))
    : designs;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-primary/5 py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20" variant="outline">
            صنع في المغرب بكل حب
          </Badge>
          <h1 className="text-4xl md:text-6xl font-extrabold text-foreground mb-6 leading-tight">
            لبس الفن ديالك، <br/><span className="text-primary">وعبر على راسك</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10">
            اكتشف آلاف التصاميم من مبدعين مغاربة. تيشرتات، كيسان، وهوديات كتهضر بلسانك.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="#designs">
              <Button size="lg" className="w-full sm:w-auto font-bold text-lg px-8" data-testid="btn-explore">
                اكتشف التصاميم
              </Button>
            </Link>
            <Link href="/seller">
              <Button size="lg" variant="outline" className="w-full sm:w-auto font-bold text-lg px-8" data-testid="btn-start-selling">
                بيع تصاميمك
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Designs Section */}
      <section id="designs" className="py-16 px-4 container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <h2 className="text-3xl font-bold text-foreground">الأكثر مبيعا</h2>
          
          <div className="flex flex-wrap justify-center gap-2">
            <Button 
              variant={filter === null ? "default" : "outline"} 
              onClick={() => setFilter(null)}
              className="rounded-full"
              data-testid="filter-all"
            >
              الكل
            </Button>
            <Button 
              variant={filter === 'tshirt' ? "default" : "outline"} 
              onClick={() => setFilter('tshirt')}
              className="rounded-full flex gap-2"
              data-testid="filter-tshirt"
            >
              <Shirt className="w-4 h-4" /> تيشرت
            </Button>
            <Button 
              variant={filter === 'hoodie' ? "default" : "outline"} 
              onClick={() => setFilter('hoodie')}
              className="rounded-full flex gap-2"
              data-testid="filter-hoodie"
            >
              <Shirt className="w-4 h-4" /> هودي
            </Button>
            <Button 
              variant={filter === 'mug' ? "default" : "outline"} 
              onClick={() => setFilter('mug')}
              className="rounded-full flex gap-2"
              data-testid="filter-mug"
            >
              <Coffee className="w-4 h-4" /> كوب
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Card key={i} className="overflow-hidden border-border/50">
                <Skeleton className="w-full aspect-square" />
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Skeleton className="h-6 w-1/4" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : filteredDesigns && filteredDesigns.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredDesigns.map((design) => (
              <Link key={design.id} href={`/design/${design.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-border/50 cursor-pointer group h-full flex flex-col" data-testid={`card-design-${design.id}`}>
                  <div className="relative aspect-square bg-muted overflow-hidden">
                    <img 
                      src={design.image_url} 
                      alt={design.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      {design.product_types.includes('tshirt') && <Badge variant="secondary" className="bg-white/90 shadow-sm text-xs py-0 px-2"><Shirt className="w-3 h-3 ml-1"/> تيشرت</Badge>}
                    </div>
                  </div>
                  <CardContent className="p-4 flex-grow">
                    <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">{design.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      بواسطة <span className="font-medium text-foreground">{design.seller_name}</span>
                    </p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 flex justify-between items-center">
                    <div className="font-extrabold text-lg text-primary">
                      {design.base_price + design.seller_price} درهم
                    </div>
                    {design.rating && design.rating > 0 && (
                      <div className="flex items-center text-sm font-medium text-amber-500">
                        <Star className="w-4 h-4 fill-amber-500 mr-1" />
                        {design.rating.toFixed(1)}
                      </div>
                    )}
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
            <h3 className="text-xl font-medium text-muted-foreground">لا توجد تصاميم متاحة حاليا</h3>
          </div>
        )}
      </section>
    </div>
  );
}
