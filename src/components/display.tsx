'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';

export default function Display() {
  const { state } = useQueueStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pathname = usePathname();

  const handleFullscreenToggle = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const isDisplayPage = pathname === '/display';

  if (!state) {
    return (
      <div className="w-full h-[80vh] flex flex-col gap-8">
        <Skeleton className="flex-1" />
        <Skeleton className="w-full h-32" />
      </div>
    );
  }

  const lastServed = [...state.served].reverse().slice(0, 4);

  return (
    <div className="relative w-full h-full flex flex-col gap-8 text-center">
       {isDisplayPage && (
        <div className="absolute top-4 right-4 z-50">
          <Button onClick={handleFullscreenToggle} variant="ghost" size="icon">
            {isFullscreen ? <Minimize className="h-6 w-6" /> : <Maximize className="h-6 w-6" />}
          </Button>
        </div>
      )}
      <Card className="flex-1 flex flex-col justify-center items-center bg-card shadow-xl">
        <CardHeader>
          <CardTitle className="text-4xl md:text-6xl text-muted-foreground font-headline">
            Now Serving
          </CardTitle>
        </CardHeader>
        <CardContent className="relative w-full h-48 flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={state.serving?.id || 'none'}
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              transition={{ duration: 0.5, type: 'spring' }}
              className="text-8xl md:text-9xl font-bold text-primary tracking-wider"
            >
              {state.serving ? state.serving.id : '----'}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl text-muted-foreground font-headline">
            Last Called
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="p-4 bg-secondary rounded-lg"
              >
                <p className="text-3xl md:text-5xl font-semibold text-secondary-foreground">
                  {lastServed[index]?.id || '----'}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
