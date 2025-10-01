import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { HeartPulse } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { ThemeToggle } from '@/components/ThemeToggle';
export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const handleLogin = (role: 'Front Desk' | 'Doctor' | 'Admin') => {
    login(role);
    if (role === 'Doctor') {
      navigate('/doctor');
    } else {
      navigate('/');
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <ThemeToggle className="absolute top-4 right-4" />
      <Card className="w-full max-w-sm animate-fade-in">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
            <HeartPulse className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-2xl font-display">EternaCare Pro</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            <Button onClick={() => handleLogin('Front Desk')} className="w-full">
              Login as Front Desk
            </Button>
            <Button onClick={() => handleLogin('Doctor')} variant="outline" className="w-full">
              Login as Doctor
            </Button>
            <Button onClick={() => handleLogin('Admin')} variant="secondary" className="w-full">
              Login as Admin
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}