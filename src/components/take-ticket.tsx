
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useQueueStore } from '@/hooks/use-queue-store';
import { Ticket, Printer, ChevronsRight } from 'lucide-react';
import type { Ticket as TicketType } from '@/lib/types';
import { Skeleton } from './ui/skeleton';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';


export default function TakeTicket() {
  const { state, takeTicket } = useQueueStore();
  const [generatedTicket, setGeneratedTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(false);

  const [corporateLogoUrl, setCorporateLogoUrl] = useState('');
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState('');

  useEffect(() => {
    // Also load logos for the printable ticket
    const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
    const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
    setCorporateLogoUrl(savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '');
    setSponsorLogoUrl(savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '');
  }, [generatedTicket]);

  const handleTakeTicket = async () => {
    setLoading(true);
    const newTicket = await takeTicket();
    if (newTicket) {
      setGeneratedTicket(newTicket);
    }
    setLoading(false);
  };
  
  const handlePrint = () => {
    document.body.classList.add('printing-ticket');
    window.print();
    document.body.classList.remove('printing-ticket');
  };

  if (!state) {
    return (
      <div className="flex justify-center items-center h-full">
        <Skeleton className="w-[480px] h-[400px] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8 pt-10">
      {/* This is the printable area */}
      {generatedTicket && (
        <div className="printable-area">
            <div 
              className="w-[320px] h-[520px] border-2 border-dashed p-6 bg-white text-black flex flex-col items-center text-center"
              style={{
                borderColor: 'hsl(var(--foreground))',
                color: 'hsl(var(--foreground))'
              }}
            >
                <div className="flex-shrink-0">
                  {corporateLogoUrl && (
                      <Image 
                          src={corporateLogoUrl} 
                          alt="Corporate Logo" 
                          width={100} 
                          height={100} 
                          className="object-contain"
                          unoptimized
                      />
                  )}
                </div>
                
                <div className="flex flex-col items-center justify-center flex-grow gap-2">
                    <p className="text-lg">Nomor Antrian Anda</p>
                    <p 
                      className="text-8xl font-bold tracking-wider"
                    >
                      {generatedTicket.id}
                    </p>
                    <p className="text-base">Harap tunggu nomor Anda dipanggil.</p>
                </div>

                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <p className="text-xs font-semibold">Supported by:</p>
                    {sponsorLogoUrl && (
                        <Image 
                            src={sponsorLogoUrl} 
                            alt="Sponsor Logo" 
                            width={120} 
                            height={40} 
                            className="object-contain"
                            unoptimized
                        />
                    )}
                    <p className='font-bold' style={{ color: 'hsl(var(--destructive))' }}>
                        Universitas Mahakarya Asia
                    </p>
                    <Link href="https://www.unmaha.ac.id" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold" style={{ color: 'hsl(var(--destructive))' }}>
                        www.unmaha.ac.id
                    </Link>
                     <p className="text-xs pt-2">{new Date(generatedTicket.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'medium' })}</p>
                </div>
            </div>
        </div>
      )}

      <Card className="w-full max-w-md text-center shadow-lg print-hide">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Selamat Datang di QueueCaller</CardTitle>
          <CardDescription>Tekan tombol di bawah untuk mendapatkan nomor antrian Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="lg" onClick={handleTakeTicket} disabled={loading} className="w-full text-lg py-8">
            {loading ? (
              'Mengambil...'
            ) : (
              <>
                <Ticket className="mr-4 h-8 w-8" />
                Ambil Nomor
              </>
            )}
          </Button>
        </CardContent>
        {generatedTicket && (
          <CardFooter className="flex-col gap-4">
            <p className="text-muted-foreground">Tiket Anda adalah:</p>
            <div className="text-6xl font-bold text-primary">{generatedTicket.id}</div>
            <Button variant="outline" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Cetak Tiket
            </Button>
          </CardFooter>
        )}
      </Card>
      
      <Card className="w-full max-w-md shadow-lg print-hide">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Sedang Dilayani</CardTitle>
                <CardDescription>Tiket yang sedang dilayani.</CardDescription>
            </div>
            <div className="text-4xl font-bold text-primary animate-pulse">
                {state.serving ? state.serving.id : '...'}
            </div>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
            <div className="text-left">
                <p className="text-sm text-muted-foreground">Nomor Anda</p>
                <p className="text-2xl font-bold">{generatedTicket?.id || '...'}</p>
            </div>
            <ChevronsRight className="h-8 w-8 text-muted-foreground"/>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Orang di Depan</p>
                {generatedTicket ? (
                    <p className="text-2xl font-bold">{Math.max(0, state.waiting.findIndex(t => t.id === generatedTicket.id))}</p>
                ) : (
                    <p className="text-2xl font-bold">{state.waiting.length}</p>
                )}
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
