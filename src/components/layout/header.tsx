
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { Ticket, LayoutDashboard, MonitorPlay, LogIn, LogOut, Settings } from 'lucide-react';
import { useEffect, useState } from 'react';

const navLinks = [
  { href: '/', label: 'Get Ticket', icon: Ticket, public: true },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, public: false },
  { href: '/display', label: 'Display', icon: MonitorPlay, public: true },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings, public: false },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<object | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        } else {
            setUser(null);
        }
    } catch (e) {
        // In case of any error (like SSR), assume no user
        setUser(null);
    }
    setLoading(false);
  }, [pathname]);

  const handleLogout = async () => {
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  const visibleLinks = navLinks.filter(link => {
    if (link.public) return true;
    if (user && pathname.startsWith('/dashboard') && link.href.startsWith('/dashboard')) return true;
    if (user && !link.href.startsWith('/dashboard')) return true;
    if (user && link.href === '/dashboard') return true;
    return false;
  }).filter(link => {
     // Hide dashboard and settings from non-dashboard pages if logged in
     if (user && !pathname.startsWith('/dashboard') && (link.href === '/dashboard' || link.href === '/dashboard/settings')) return false;
     // Only show dashboard-related links on dashboard pages
     if (pathname.startsWith('/dashboard')) {
        return link.href.startsWith('/dashboard') || link.href === '/';
     }
     if (user) {
         return link.public;
     }
     return link.public;
  });

   const mainLinks = navLinks.filter(l => l.href === '/' || l.href === '/display');
   const dashboardLinks = navLinks.filter(l => l.href.startsWith('/dashboard'));


  if (isFullscreen && pathname === '/display') {
    return null;
  }

  const renderLinks = () => {
    if (pathname.startsWith('/dashboard')) {
      return dashboardLinks.map((link) => (
        <Button
          key={link.href}
          variant="ghost"
          asChild
          className={cn(
            'text-sm font-medium transition-colors',
            pathname === link.href
              ? 'text-primary'
              : 'text-muted-foreground hover:text-primary'
          )}
        >
          <Link href={link.href}>
            <link.icon className="mr-2 h-4 w-4" />
            {link.label}
          </Link>
        </Button>
      ));
    }
    return mainLinks.map((link) => (
        <Button
          key={link.href}
          variant="ghost"
          asChild
          className={cn(
            'text-sm font-medium transition-colors',
            pathname === link.href
              ? 'text-primary'
              : 'text-muted-foreground hover:text-primary'
          )}
        >
          <Link href={link.href}>
            <link.icon className="mr-2 h-4 w-4" />
            {link.label}
          </Link>
        </Button>
      ));
  }


  return (
    <div className="fullscreen:hidden">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Ticket className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline text-lg">QueueCaller</span>
          </Link>
          <nav className="flex items-center space-x-2 lg:space-x-4 flex-grow">
            {user && renderLinks()}
            {!user && mainLinks.map(link => (
                 <Button
                    key={link.href}
                    variant="ghost"
                    asChild
                    className={cn(
                        'text-sm font-medium transition-colors',
                        pathname === link.href
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    )}
                    >
                    <Link href={link.href}>
                        <link.icon className="mr-2 h-4 w-4" />
                        {link.label}
                    </Link>
                </Button>
            ))}
          </nav>
           <div className="flex items-center gap-2">
            {!loading && (
              user ? (
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              ) : (
                 pathname !== '/login' && (
                    <Button asChild>
                      <Link href="/login">
                        <LogIn className="mr-2 h-4 w-4" />
                        Login
                      </Link>
                    </Button>
                  )
              )
            )}
          </div>
        </div>
      </header>
      <Separator />
    </div>
  );
}
