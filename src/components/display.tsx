
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from './ui/button';
import { Expand, Minimize } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Skeleton } from './ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';

export default function Display() {
  const { state } = useQueueStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const [corporateLogo, setCorporateLogo] = useState<string | null>(null);
  const [sponsorLogo, setSponsorLogo] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const loadDisplayData = () => {
      // Corporate Logo
       try {
        const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
        setCorporateLogo(savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '');
      } catch (e) {
        console.error("Failed to load corporate logo", e);
        setCorporateLogo(PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '');
      }

      // Sponsor Logo
       try {
        const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
        setSponsorLogo(savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '');
      } catch (e) {
        console.error("Failed to load sponsor logo", e);
        setSponsorLogo(PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '');
      }
    };

  useEffect(() => {
    if (!isMounted) return;
    
    loadDisplayData();

    // Listen for storage changes to update UI in real-time
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === CORPORATE_LOGO_KEY || e.key === SPONSOR_LOGO_KEY) {
            loadDisplayData();
        }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [isMounted]);

  useEffect(() => {
    if (state?.serving?.id && state?.counters) {
        const counterName = state.counters.find(c => c.id === state.serving?.servedByCounter)?.name || `Loket ${state.serving?.servedByCounter}`;
        const textToSpeak = `Nomor antrian, ${state.serving.id.replace(/-/g, ' ')}, di ${counterName}`;
        
        try {
            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            utterance.lang = 'id-ID';
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error("Speech synthesis failed", error);
        }
    }
  }, [state?.serving?.id, state?.serving?.servedByCounter, state?.counters]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
    const elem = mainRef.current?.parentElement;
    if (!elem) return;

    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const lastServedTickets = state?.served.slice(-4).reverse() || [];

  if (!isMounted || corporateLogo === null || sponsorLogo === null || !state || !state.counters) {
      return (
      <div className="flex flex-col h-full bg-background fullscreen:bg-background gap-4 p-4">
        <header className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg">
          <Skeleton className="h-10 w-36" />
          <div className="text-right">
             <Skeleton className="h-6 w-48" />
             <Skeleton className="h-4 w-40 mt-2" />
          </div>
        </header>
        <main className="flex-grow flex flex-col gap-4">
            <Skeleton className="h-3/5 w-full"/>
            <div className="h-2/5 grid grid-cols-4 gap-4">
                <Skeleton className="h-full w-full"/>
                <Skeleton className="h-full w-full"/>
                <Skeleton className="h-full w-full"/>
                <Skeleton className="h-full w-full"/>
            </div>
        </main>
         <footer className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg">
            <Skeleton className="h-10 w-28" />
            <Skeleton className="h-6 w-72" />
            <Skeleton className="h-10 w-10" />
         </footer>
      </div>
    );
  }


  return (
    <div ref={mainRef as React.RefObject<HTMLDivElement>} className="flex flex-col h-full bg-background fullscreen:bg-background">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg fullscreen:m-2">
        <div className="flex items-center gap-4">
            {corporateLogo && <Image src={corporateLogo} alt="Corporate Logo" width={150} height={40} className="object-contain" />}
        </div>
        <div className="text-right">
          <h1 className="text-xl font-bold">Antrian Pelayanan</h1>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col gap-4 p-4 fullscreen:p-2">
        {/* Currently Serving */}
        <Card className="flex flex-col items-center justify-center text-center bg-primary text-primary-foreground shadow-xl flex-grow-[3]">
            <CardHeader className="w-full pt-6 pb-2">
                <CardTitle className="text-4xl md:text-5xl font-semibold tracking-wider">NOMOR ANTRIAN</CardTitle>
            </CardHeader>
            <CardContent className="p-6 w-full h-full flex flex-col justify-center items-center">
                <p className="text-8xl md:text-9xl lg:text-[12rem] font-bold leading-none my-2 md:my-4 animate-pulse">
                    {state?.serving?.id || '----'}
                </p>
                <p className="text-4xl md:text-5xl lg:text-6xl font-semibold">
                    DI <span className="font-bold">{state?.serving && state?.counters ? (state.counters.find(c => c.id === state.serving.servedByCounter)?.name || state.serving.servedByCounter) : '----'}</span>
                </p>
            </CardContent>
        </Card>

        {/* Last Served */}
        <Card className="shadow-lg flex-grow-[2]">
            <CardHeader className='pb-2'>
                <CardTitle className="text-2xl text-center">Antrian Terakhir</CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-full">
                <div className="grid grid-cols-4 gap-4 h-[calc(100%-2rem)]">
                    <AnimatePresence>
                        {lastServedTickets.map((ticket) => (
                            <motion.div
                                key={ticket.id}
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 20 }}
                                transition={{ duration: 0.5 }}
                                className="h-full"
                            >
                                <Card className="shadow-md bg-card h-full">
                                    <CardContent className="flex flex-col items-center justify-center h-full p-2">
                                        <p className="text-4xl md:text-5xl font-bold">{ticket.id}</p>
                                        <p className="text-md md:text-lg text-muted-foreground">di {state.counters.find(c => c.id === ticket.servedByCounter)?.name || ticket.servedByCounter}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {Array.from({ length: Math.max(0, 4 - lastServedTickets.length) }).map((_, index) => (
                        <Card key={`placeholder-${index}`} className="shadow-md bg-muted/50 flex items-center justify-center">
                            <CardContent className="p-2">
                                <p className="text-muted-foreground text-3xl md:text-4xl font-semibold">...</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:m-2 fullscreen:rounded-lg">
        <div className="flex items-center gap-4">
           {sponsorLogo && <Image src={sponsorLogo} alt="Sponsor Logo" width={120} height={40} className="object-contain" />}
        </div>
        <div className="text-center">
            <p className="text-lg font-bold">Terima Kasih Atas Kunjungan Anda</p>
        </div>
        <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="print-hide">
            {isFullscreen ? <Minimize /> : <Expand />}
        </Button>
      </footer>
    </div>
  );
}

    
