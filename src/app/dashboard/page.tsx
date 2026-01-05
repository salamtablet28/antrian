
'use client';

import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Dashboard from '@/components/dashboard';
import { Skeleton } from '@/components/ui/skeleton';


export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <div className="grid gap-6 md:grid-cols-3">
            <Skeleton className="md:col-span-2 h-96" />
            <Skeleton className="md:col-span-1 h-96" />
        </div>
      </div>
    );
  }

  return <Dashboard />;
}
