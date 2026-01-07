
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { Button } from './ui/button';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Link from 'next/link';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from "embla-carousel-autoplay"
import type { Ad } from '@/lib/types';


const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';
const ADS_STORAGE_KEY = 'carouselAds';

export default function Display() {
  const { state } = useQueueStore();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const pathname = usePathname();

  const [corporateLogoUrl, setCorporateLogoUrl] = useState('');
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState('');
  const [adImages, setAdImages] = useState<Ad[]>([]);

  const plugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false })
  )

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CORPORATE_LOGO_KEY) {
        setCorporateLogoUrl(e.newValue || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '');
      }
      if (e.key === SPONSOR_LOGO_KEY) {
        setSponsorLogoUrl(e.newValue || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '');
      }
      if (e.key === ADS_STORAGE_KEY) {
        setAdImages(e.newValue ? JSON.parse(e.newValue) : PlaceHolderImages.filter(p => p.id.startsWith('ad-')));
      }
    };
    
    // Initial load
    const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
    const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
    const savedAdsRaw = localStorage.getItem(ADS_STORAGE_KEY);

    setCorporateLogoUrl(savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '');
    setSponsorLogoUrl(savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '');
    if (savedAdsRaw) {
      setAdImages(JSON.parse(savedAdsRaw));
    } else {
      setAdImages(PlaceHolderImages.filter(p => p.id.startsWith('ad-')));
    }

    window.addEventListener('storage', handleStorageChange);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };

  }, []);


  const handleFullscreenToggle = () => {
    const elem = document.documentElement;
    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(err => {
        alert(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      document.exitFullscreen();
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

  if (!state || !state.counters) {
    return (
      <div className="w-full h-full flex flex-row gap-8 p-4">
        <Skeleton className="w-2/3" />
        <div className="w-1/3 flex flex-col gap-4">
          <Skeleton className="flex-1" />
          <Skeleton className="flex-1" />
          <Skeleton className="flex-1" />
        </div>
      </div>
    );
  }
  
  const lastServed = [...state.served].reverse().slice(0, 4);

  const getCounterName = (ticketId: string | undefined) => {
    if (!ticketId) return '----';
    const servedTicket = state.served.find(t => t.id === ticketId);
    if (!servedTicket) return '----';
    return state.counters.find(c => c.name === servedTicket.servedByCounter)?.name || servedTicket.servedByCounter || '----';
  }

  const getServingCounterName = () => {
    if(!state.serving) return '';
    const counterName = state.serving.servedByCounter;
    return state.counters.find(c => c.name === counterName)?.name || counterName || '';
  }


  return (
    <div className="relative w-full h-full flex flex-col md:flex-row gap-4 text-center p-4 fullscreen:p-4 bg-background">
       {isDisplayPage && !isFullscreen && (
        <div className="absolute top-4 right-4 z-50">
          <Button onClick={handleFullscreenToggle} variant="ghost" size="icon">
            <Maximize className="h-6 w-6" />
          </Button>
        </div>
      )}
       {isDisplayPage && isFullscreen && (
        <div className="absolute top-4 right-4 z-50">
          <Button onClick={handleFullscreenToggle} variant="ghost" size="icon" className="text-white bg-black/20 hover:bg-black/40 hover:text-white">
            <Minimize className="h-6 w-6" />
          </Button>
        </div>
      )}
      
      {/* Left Column */}
      <div className="w-full md:w-2/3 flex-grow flex flex-col gap-4">
        <Card className="relative flex-grow flex flex-col justify-center items-center bg-card shadow-xl overflow-hidden">
            <CardHeader>
            <CardTitle className="text-4xl md:text-5xl text-muted-foreground font-headline">
                Nomor Antrian
            </CardTitle>
            </CardHeader>
            <CardContent className="relative w-full flex-grow flex flex-col items-center justify-center overflow-hidden">
             {corporateLogoUrl && (
                <Image
                    src={corporateLogoUrl}
                    alt="Corporate Logo"
                    width={150}
                    height={40}
                    className="object-contain absolute top-4 left-4"
                />
            )}
            <AnimatePresence mode="popLayout">
                <motion.div
                key={state.serving?.id || 'none'}
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                transition={{ duration: 0.5, type: 'spring' }}
                className="text-8xl md:text-9xl lg:text-[12rem] font-bold text-primary tracking-wider"
                >
                {state.serving ? state.serving.id : '----'}
                </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="popLayout">
               <motion.div
                key={`${state.serving?.id}-counter` || 'none-counter'}
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                transition={{ duration: 0.5, type: 'spring', delay: 0.1 }}
                className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground mt-4"
                >
                 {getServingCounterName()}
                </motion.div>
            </AnimatePresence>
            </CardContent>
        </Card>
      </div>

      {/* Right Column */}
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <Card className="col-span-1 shadow-xl flex flex-col">
            <CardHeader>
            <CardTitle className="text-2xl md:text-3xl text-muted-foreground font-headline">
                Panggilan Terakhir
            </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-around gap-2 p-4 pt-0">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="p-2 bg-secondary rounded-lg flex-1 flex items-center justify-between px-4"
              >
                <p className="text-3xl md:text-4xl font-semibold text-secondary-foreground">
                  {lastServed[index]?.id || '----'}
                </p>
                <p className="text-xl md:text-2xl font-medium text-muted-foreground">
                  {getCounterName(lastServed[index]?.id)}
                </p>
              </div>
            ))}
            </CardContent>
        </Card>

        {adImages.length > 0 && (
          <Card className="shadow-xl">
            <Carousel 
                opts={{ loop: true }}
                plugins={[plugin.current]}
                className="w-full"
                onMouseEnter={plugin.current.stop}
                onMouseLeave={plugin.current.reset}
            >
              <CarouselContent>
                {adImages.map((ad, index) => (
                  <CarouselItem key={ad.id}>
                    <div className="p-1">
                      <Card className="overflow-hidden">
                        <CardContent className="flex aspect-video items-center justify-center p-0">
                          <Image 
                            src={ad.imageUrl}
                            alt={ad.description}
                            width={600}
                            height={338}
                            className="w-full h-full object-cover"
                            data-ai-hint={ad.imageHint}
                          />
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </Card>
        )}
        
        <div className="w-full flex justify-center items-center py-2 shrink-0 mt-auto">
          <div className="flex flex-col items-center gap-2">
              <span className="text-sm text-muted-foreground">Supported by:</span>
              {sponsorLogoUrl && (
              <Image
                  src={sponsorLogoUrl}
                  alt="Sponsor Logo"
                  width={150}
                  height={50}
                  className="object-contain"
              />
              )}
              <p className='font-bold' style={{ color: 'hsl(var(--destructive))' }}>
                  Universitas Mahakarya Asia
              </p>
              <Link href="https://www.unmaha.ac.id" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold hover:underline" style={{ color: 'hsl(var(--destructive))' }}>
                www.unmaha.ac.id
              </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
