import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, LogOut, LayoutDashboard, Rocket } from 'lucide-react';
import { useAuth } from '@/hooks/useAuthMongoDB';
import { signOut } from '@/lib/auth-mongodb';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Navbar() {
  const { profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const hideAuthInNavbar = location.pathname === "/";

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      toast.error('Failed to sign out');
    } else {
      toast.success('Signed out successfully');
      navigate('/');
    }
  };

  const getDashboardPath = () => {
    if (!profile) return '/';
    if (profile.roles.includes('admin')) return '/admin/users';
    if (profile.roles.includes('seller')) return '/seller/dashboard';
    return '/client/dashboard';
  };

  return (
    <nav className='border-b border-space-border bg-card/50 backdrop-blur-sm sticky top-0 z-50'>
      <div className='container mx-auto px-4 py-4'>
        <div className='flex items-center justify-between'>
          <Link to='/' className='flex items-center gap-2 group'>
            <div className='p-2 rounded-lg bg-gradient-primary group-hover:shadow-glow transition-all'>
              <Rocket className='h-6 w-6 text-primary-foreground' />
            </div>
            <span className='text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent'>
              SpaceOut
            </span>
          </Link>

          <div className='flex items-center gap-4'>
            {/* Hide auth/user controls on the Home route to keep landing minimal */}
            {!hideAuthInNavbar && !loading && (
              <>
                {profile ? (
                  <>
                    {profile && Array.isArray(profile.roles) && profile.roles.includes('client') && (
                      <Button
                        variant='ghost'
                        size='icon'
                        onClick={() => navigate('/client/cart')}
                        className='hover:bg-primary/10'
                      >
                        <ShoppingCart className='h-5 w-5' />
                      </Button>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='icon' className='hover:bg-primary/10'>
                          <User className='h-5 w-5' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end' className='w-48'>
                        <DropdownMenuItem onClick={() => navigate(getDashboardPath())}>
                          <LayoutDashboard className='h-4 w-4 mr-2' />
                          Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleSignOut}>
                          <LogOut className='h-4 w-4 mr-2' />
                          Sign Out
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : (
                  <Button onClick={() => navigate('/auth')} className='bg-gradient-primary hover:shadow-glow'>
                    Sign In
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
