
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from './ui/button';
import { Expand, Minimize } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Skeleton } from './ui/skeleton';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';
const INSTANCE_NAME_KEY = 'instanceName';

export default function Display() {
  const { state } = useQueueStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const [corporateLogo, setCorporateLogo] = useState<string | null>(null);
  const [sponsorLogo, setSponsorLogo] = useState<string | null>(null);
  const [instanceName, setInstanceName] = useState<string | null>(null);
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

      // Instance Name
       try {
        const savedInstanceName = localStorage.getItem(INSTANCE_NAME_KEY);
        setInstanceName(savedInstanceName || 'QueueCaller');
      } catch(e) {
        console.error("Failed to load instance name", e);
        setInstanceName('QueueCaller');
      }
    };

  useEffect(() => {
    if (!isMounted) return;
    
    loadDisplayData();

    // Listen for storage changes to update UI in real-time
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === CORPORATE_LOGO_KEY || e.key === SPONSOR_LOGO_KEY || e.key === INSTANCE_NAME_KEY) {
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
            // Cancel any previous speech to avoid overlap
            window.speechSynthesis.cancel();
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
  
    if (!isMounted || corporateLogo === null || sponsorLogo === null || instanceName === null || !state || !state.counters) {
      return (
      <div className="flex flex-col h-full bg-background fullscreen:bg-background gap-4 fullscreen:p-0">
        <header className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg">
          <Skeleton className="h-10 w-36" />
          <div className="text-right">
             <Skeleton className="h-6 w-48" />
             <Skeleton className="h-4 w-40 mt-2" />
          </div>
        </header>
        <main className="flex-grow flex flex-col gap-4 p-4 fullscreen:p-0">
            <Skeleton className="h-full w-full"/>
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
    <div ref={mainRef as React.RefObject<HTMLDivElement>} className="flex flex-col h-full bg-background fullscreen:bg-background fullscreen:p-0">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg fullscreen:m-2">
        <div className="flex items-center gap-4">
            {corporateLogo && <Image src={corporateLogo} alt="Corporate Logo" width={150} height={40} className="object-contain h-10" />}
            <p className="text-xl font-bold hidden md:block">{instanceName}</p>
        </div>
        <div className="text-right">
          <h1 className="text-xl font-bold">Antrian Pelayanan</h1>
          <p className="text-sm text-muted-foreground">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col p-4 fullscreen:p-2 fullscreen:overflow-hidden">
        {/* Currently Serving */}
        <Card className="flex flex-col items-center justify-center text-center bg-primary text-primary-foreground shadow-xl flex-grow">
            <CardHeader className="w-full pt-6 pb-2">
                <CardTitle className="text-4xl md:text-5xl font-semibold tracking-wider">NOMOR ANTRIAN</CardTitle>
            </CardHeader>
            <CardContent className="p-6 w-full h-full flex flex-col justify-center items-center">
                <p className="text-8xl md:text-9xl lg:text-[12rem] font-bold leading-none my-2 md:my-4">
                    {state?.serving?.id || '----'}
                </p>
                <p className="text-4xl md:text-5xl lg:text-6xl font-semibold">
                    DI <span className="font-bold">{state?.serving && state?.counters ? (state.counters.find(c => c.id === state.serving.servedByCounter)?.name || state.serving.servedByCounter) : '----'}</span>
                </p>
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

    