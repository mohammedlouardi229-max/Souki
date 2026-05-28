import { Link } from 'wouter';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Layout({ children }: { children: React.ReactNode }) {
  const { items } = useCart();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans" dir="rtl">
      <header className="border-b bg-white sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-primary tracking-tight" data-testid="link-home">
            سوقي
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link href="/seller">
              <Button variant="ghost" className="text-primary font-bold hover:bg-primary/10" data-testid="link-sell">
                بيع تصاميمك
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="flex items-center gap-2" data-testid="link-login">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">تسجيل الدخول</span>
              </Button>
            </Link>
            <Link href="/cart" className="relative flex items-center justify-center p-2 text-foreground hover:text-primary transition-colors" data-testid="link-cart">
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center translate-x-1 -translate-y-1">
                  {itemCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-grow">
        {children}
      </main>
      <footer className="border-t bg-white py-12 mt-12">
        <div className="container mx-auto px-4 flex flex-col items-center">
          <Link href="/" className="text-3xl font-bold text-primary mb-4" data-testid="link-footer-home">
            سوقي
          </Link>
          <p className="text-muted-foreground text-center max-w-md mb-8">
            ماركت بلايس للطباعة عند الطلب. اكتشف تصاميم مغربية أصلية وادعم المبدعين المحليين.
          </p>
          <div className="flex gap-6 mb-8">
            <Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors text-sm" data-testid="link-admin">
              لوحة الأدمن
            </Link>
            <span className="text-border">|</span>
            <Link href="/seller" className="text-muted-foreground hover:text-primary transition-colors text-sm" data-testid="link-footer-seller">
              لوحة المصمم
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            جميع الحقوق محفوظة &copy; {new Date().getFullYear()} سوقي
          </p>
        </div>
      </footer>
    </div>
  );
}
