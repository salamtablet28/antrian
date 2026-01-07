
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQueueStore } from '@/hooks/use-queue-store';
import { Ticket, ChevronsRight, Printer } from 'lucide-react';
import type { Ticket as TicketType } from '@/lib/types';
import { Skeleton } from './ui/skeleton';
import { useTicketPrintStore } from '@/hooks/use-ticket-print-store';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { takeTicket } from '@/lib/queue-actions';

const INSTANCE_NAME_KEY = 'instanceName';

export default function TakeTicket() {
  const { state } = useQueueStore();
  const [loading, setLoading] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState<TicketType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [instanceName, setInstanceName] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  
  const { setTicketToPrint, printTicket } = useTicketPrintStore();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      const savedInstanceName = localStorage.getItem(INSTANCE_NAME_KEY);
      setInstanceName(savedInstanceName || 'QueueCaller');
    }
  }, [isMounted]);

  const handleTakeTicket = async () => {
    setLoading(true);
    const newTicket = takeTicket();
    if (newTicket) {
      setGeneratedTicket(newTicket);
      setTicketToPrint(newTicket);
      setIsModalOpen(true);
    }
    setLoading(false);
  };

  const handlePrintClick = () => {
    if (generatedTicket) {
      printTicket();
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false);
    setGeneratedTicket(null); // Reset ticket after closing modal
  }
  
  useEffect(() => {
    if (!isModalOpen) {
        setGeneratedTicket(null);
    }
  }, [isModalOpen]);


  if (!isMounted || !state || instanceName === null) {
    return (
      <div className="flex flex-col items-center justify-center gap-8 pt-10">
        <Skeleton className="w-full max-w-md h-[240px] rounded-lg" />
        <Skeleton className="w-full max-w-md h-[160px] rounded-lg" />
      </div>
    );
  }

  return (
    <>
    <div className="flex flex-col items-center justify-center gap-8 pt-10">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Selamat Datang di {instanceName}</CardTitle>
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
      </Card>
      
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
                <p className="text-sm text-muted-foreground">Antrian Berikutnya</p>
                 <p className="text-2xl font-bold">{state.waiting.length > 0 ? state.waiting[0].id : '...'}</p>
            </div>
            <ChevronsRight className="h-8 w-8 text-muted-foreground"/>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Antrian</p>
                <p className="text-2xl font-bold">{state.waiting.length}</p>
            </div>
        </CardContent>
      </Card>
    </div>

    <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-2xl">Nomor Antrian Anda</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
                Silakan tunggu hingga nomor Anda dipanggil.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex items-center justify-center py-8">
                <p className="text-8xl font-bold text-primary">{generatedTicket?.id}</p>
            </div>
            <AlertDialogFooter className="sm:justify-between gap-2">
                <Button variant="outline" onClick={handleModalClose} className="w-full sm:w-auto">
                    Selesai
                </Button>
                <Button onClick={handlePrintClick} className="w-full sm:w-auto">
                    <Printer className="mr-2 h-4 w-4" />
                    Cetak Tiket
                </Button>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

    