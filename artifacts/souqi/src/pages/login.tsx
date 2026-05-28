import { Link, useLocation } from 'wouter';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SiGoogle } from 'react-icons/si';

export default function Login() {
  const [, setLocation] = useLocation();

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/seller`
      }
    });

    if (error) {
      console.error('Error logging in:', error.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-border/50">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 flex items-center justify-center rounded-full mb-4">
            <span className="text-2xl font-bold text-primary">سوقي</span>
          </div>
          <CardTitle className="text-2xl font-bold">تسجيل الدخول</CardTitle>
          <CardDescription className="text-base">
            سجل دخولك للبدء في بيع تصاميمك أو إدارة طلباتك
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            className="w-full py-6 text-base font-medium" 
            variant="outline"
            onClick={handleGoogleLogin}
            data-testid="btn-google-login"
          >
            <SiGoogle className="ml-2 w-5 h-5 text-red-500" />
            الدخول بـ Google
          </Button>
          
          <div className="text-center text-sm text-muted-foreground">
            بتسجيل الدخول، أنت توافق على شروط الخدمة وسياسة الخصوصية الخاصة بنا.
          </div>
          
          <div className="pt-4 text-center">
            <Link href="/" className="text-sm font-medium text-primary hover:underline" data-testid="link-back-home">
              العودة للصفحة الرئيسية
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
