
'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/login');
    }
  }, [router]);

  // You can add a loading state here
  if (typeof window !== 'undefined' && !localStorage.getItem('user')) {
    return (
        <div className="space-y-4">
         <Skeleton className="h-96 w-full" />
       </div>
     );
  }

  return <>{children}</>;
}
