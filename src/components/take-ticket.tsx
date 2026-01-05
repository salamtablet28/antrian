
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useQueueStore } from '@/hooks/use-queue-store';
import { Ticket, Printer, ChevronsRight } from 'lucide-react';
import type { Ticket as TicketType } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

export default function TakeTicket() {
  const { state, takeTicket } = useQueueStore();
  const [generatedTicket, setGeneratedTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleTakeTicket = async () => {
    setLoading(true);
    const newTicket = await takeTicket();
    if (newTicket) {
      setGeneratedTicket(newTicket);
    }
    setLoading(false);
  };
  
  const handlePrint = () => {
    const printableArea = document.querySelector('.printable-area');
    if(printableArea) {
      window.print();
    }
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
      <Card className="w-full max-w-md text-center shadow-lg">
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
      
      {generatedTicket && (
        <div className="printable-area">
          <Card className="w-80 text-center border-4 border-dashed border-foreground">
            <CardHeader>
              <CardTitle className="text-2xl">QueueCaller</CardTitle>
              <CardDescription>Nomor Antrian Anda</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-8xl font-bold">{generatedTicket.id}</p>
            </CardContent>
            <CardFooter className="flex-col text-sm text-muted-foreground">
              <p>Harap tunggu nomor Anda dipanggil.</p>
              <p>Terima kasih atas kesabaran Anda.</p>
              <p>{new Date(generatedTicket.timestamp).toLocaleString()}</p>
            </CardFooter>
          </Card>
        </div>
      )}

      <Card className="w-full max-w-md shadow-lg">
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
