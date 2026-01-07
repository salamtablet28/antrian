
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay";
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from './ui/button';
import { Expand, Minimize } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Ad } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

const ADS_STORAGE_KEY = 'carouselAds';
const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';

export default function Display() {
  const { state } = useQueueStore();
  const [api, setApi] = useState<CarouselApi>();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  const [adImages, setAdImages] = useState<Ad[] | null>(null);
  const [corporateLogo, setCorporateLogo] = useState<string | null>(null);
  const [sponsorLogo, setSponsorLogo] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Function to load all data from localStorage or fall back to defaults
    const loadDisplayData = () => {
      // Ads
      try {
        const savedAdsRaw = localStorage.getItem(ADS_STORAGE_KEY);
        if (savedAdsRaw && savedAdsRaw !== 'undefined' && savedAdsRaw !== 'null') {
          const parsedAds = JSON.parse(savedAdsRaw);
          if (Array.isArray(parsedAds) && parsedAds.length > 0) {
            setAdImages(parsedAds);
          } else {
            const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
            setAdImages(defaultAds);
          }
        } else {
          const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
          setAdImages(defaultAds);
        }
      } catch (e) {
          console.error("Failed to load ads", e);
          const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
          setAdImages(defaultAds);
      }
      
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
    
    loadDisplayData();

    // Listen for storage changes to update UI in real-time
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === ADS_STORAGE_KEY || e.key === CORPORATE_LOGO_KEY || e.key === SPONSOR_LOGO_KEY) {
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
        const counterName = state.counters.find(c => c.id === state.serving?.servedByCounter)?.name || state.serving?.servedByCounter || `Loket ${state.counter}`;
        const textToSpeak = `Nomor antrian, ${state.serving.id.replace(/-/g, ' ')}, di ${counterName}`;

        try {
            const utterance = new SpeechSynthesisUtterance(textToSpeak);
            utterance.lang = 'id-ID';
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error("Speech synthesis failed", error);
        }
    }
  }, [state?.serving?.id, state?.serving?.servedByCounter, state?.counter, state?.counters]);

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

  if (!isMounted || adImages === null || corporateLogo === null || sponsorLogo === null) {
      return (
      <div className="flex flex-col h-full bg-background fullscreen:bg-background gap-4 p-4">
        <header className="flex items-center justify-between p-4 bg-card text-card-foreground shadow-md fullscreen:rounded-lg">
          <Skeleton className="h-10 w-36" />
          <div className="text-right">
             <Skeleton className="h-6 w-48" />
             <Skeleton className="h-4 w-40 mt-2" />
          </div>
        </header>
        <main className="flex-grow flex flex-col md:flex-row gap-4">
            <div className="flex-1 md:w-3/5">
                <Skeleton className="h-full w-full rounded-lg" />
            </div>
            <div className="flex-1 md:w-2/5 flex flex-col gap-4">
                <Skeleton className="flex-grow rounded-lg"/>
                 <div className="grid grid-cols-2 gap-4 h-1/2">
                    <Skeleton className="h-full w-full rounded-lg"/>
                    <Skeleton className="h-full w-full rounded-lg"/>
                    <Skeleton className="h-full w-full rounded-lg"/>
                    <Skeleton className="h-full w-full rounded-lg"/>
                 </div>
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
      <main className="flex-grow relative p-4 fullscreen:p-2">
        <Carousel
            className="absolute inset-0 w-full h-full"
            plugins={[Autoplay({ delay: 5000 })]}
            setApi={setApi}
            opts={{ loop: true }}
        >
            <CarouselContent className="h-full -ml-0">
                {adImages.map((ad) => (
                    <CarouselItem key={ad.id} className="h-full pl-0">
                        <div className="relative h-full w-full">
                            <Image
                                src={ad.imageUrl}
                                alt={ad.description}
                                fill
                                className="object-cover rounded-lg"
                            />
                        </div>
                    </CarouselItem>
                ))}
                {adImages.length === 0 && (
                    <CarouselItem className="h-full flex items-center justify-center bg-muted rounded-lg pl-0">
                        <p className="text-muted-foreground">Tidak ada iklan untuk ditampilkan.</p>
                    </CarouselItem>
                )}
            </CarouselContent>
        </Carousel>

        <div className="absolute bottom-0 left-0 right-0 p-4 fullscreen:p-2">
            <div className="grid grid-cols-3 gap-4 fullscreen:gap-2">
                {/* Left Side (Last Served) */}
                <div className="col-span-1">
                    <Card className="bg-white/80 dark:bg-black/70 backdrop-blur-sm shadow-xl h-full">
                        <CardContent className="p-4 h-full">
                            <h2 className="text-xl font-bold text-center mb-2">Antrian Terakhir</h2>
                            <div className="grid grid-cols-2 gap-2 h-[calc(100%-2rem)]">
                                {(state?.served.slice(-4).reverse() || []).map((ticket) => (
                                <Card key={ticket.id} className="shadow-lg">
                                    <CardContent className="flex flex-col items-center justify-center h-full p-2">
                                    <p className="text-xl md:text-3xl font-bold">{ticket.id}</p>
                                    <p className="text-xs md:text-sm text-muted-foreground">di {ticket.servedByCounter}</p>
                                    </CardContent>
                                </Card>
                                ))}
                                {Array.from({ length: Math.max(0, 4 - (state?.served.length || 0)) }).map((_, index) => (
                                <Card key={`placeholder-${index}`} className="shadow-lg bg-muted/50 flex items-center justify-center">
                                    <CardContent className="p-2">
                                        <p className="text-muted-foreground text-xs md:text-sm">Menunggu...</p>
                                    </CardContent>
                                </Card>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                {/* Right Side (Currently Serving) */}
                <div className="col-span-2">
                    <Card className="flex flex-col items-center justify-center text-center bg-primary/90 dark:bg-primary/80 backdrop-blur-sm text-primary-foreground shadow-2xl h-full">
                        <CardContent className="p-6">
                            <p className="text-2xl md:text-4xl font-semibold tracking-wider">NOMOR ANTRIAN</p>
                            <p className="text-7xl md:text-9xl font-bold leading-none my-2 md:my-4">
                                {state?.serving?.id || '----'}
                            </p>
                            <p className="text-2xl md:text-4xl font-semibold">
                                DI <span className="font-bold">{state?.serving && state?.counters ? (state.counters.find(c => c.id === state.serving.servedByCounter)?.name || state.serving.servedByCounter) : '----'}</span>
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>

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
