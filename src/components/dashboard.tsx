
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Megaphone, RefreshCw, Check, Users, RotateCcw } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Skeleton } from './ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';

export default function Dashboard() {
  const { state, callNext, recall, markAsServed, resetQueue, setCounter } = useQueueStore();
  
  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      window.speechSynthesis.speak(utterance);
    } else {
      console.log('Text-to-speech not supported in this browser.');
    }
  };

  const handleCallNext = async () => {
    const ticket = await callNext();
    if (ticket && state) {
      const counterName = state.counters?.find(c => c.id === state.counter)?.name || state.counter;
      const ticketNumberPalembang = ticket.id.replace(/-/g, ' ').split('').join(' ');
      const counterNamePalembang = counterName.toString().replace(/(\d+)/g, ' $1');

      const textToSpeak = `Nomor antrian, ${ticket.id.replace(/-/g, ' ')}, di ${counterName}. . . . Nomor antrian, ${ticketNumberPalembang}, di ${counterNamePalembang}`;
      speak(textToSpeak);
    }
  };

  const handleRecall = () => {
    const ticket = recall();
    if (ticket && state) {
      const counterName = state.counters?.find(c => c.id === state.counter)?.name || state.counter;
       const ticketNumberPalembang = ticket.id.replace(/-/g, ' ').split('').join(' ');
       const counterNamePalembang = counterName.toString().replace(/(\d+)/g, ' $1');

      const textToSpeak = `Panggilan ulang untuk nomor antrian, ${ticket.id.replace(/-/g, ' ')}, di ${counterName}. . . . Panggilan ulang untuk nomor antrian, ${ticketNumberPalembang}, di ${counterNamePalembang}`;
      speak(textToSpeak);
    }
  };

  const handleCounterChange = (value: string) => {
    const counterId = parseInt(value, 10);
    if (!isNaN(counterId)) {
      setCounter(counterId);
    }
  };

  if (!state || !state.counters) {
    return (
       <div className="grid gap-6 md:grid-cols-3">
        <Skeleton className="md:col-span-2 h-96" />
        <Skeleton className="md:col-span-1 h-96" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="md:col-span-2 flex flex-col gap-6">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl">Sedang Dilayani</CardTitle>
            <CardDescription>
                Nomor antrian yang sedang dilayani di <b>{state.counters.find(c => c.id === state.counter)?.name || `Loket ${state.counter}`}</b>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-8xl font-bold text-primary h-28 flex items-center justify-center">
              {state.serving ? state.serving.id : '-'}
            </p>
          </CardContent>
          <CardFooter className="justify-center">
             <Button onClick={handleRecall} disabled={!state.serving} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Panggil Ulang
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="shadow-md">
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle>Antrian Menunggu</CardTitle>
              <CardDescription>Ada {state.waiting.length} orang dalam antrian.</CardDescription>
            </div>
            <Users className="h-8 w-8 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-72">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Nomor Tiket</TableHead>
                    <TableHead>Waktu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.waiting.length > 0 ? (
                    state.waiting.map((ticket, index) => (
                      <TableRow key={ticket.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{ticket.id}</TableCell>
                        <TableCell>{new Date(ticket.timestamp).toLocaleTimeString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-24">
                        Antrian masih kosong.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-1">
        <Card className="sticky top-20 shadow-md">
          <CardHeader>
            <CardTitle>Kontrol</CardTitle>
            <CardDescription>Kelola alur antrian.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
             <div className="space-y-2">
              <Label htmlFor="counter-select">Pilih Loket</Label>
              <Select value={String(state.counter)} onValueChange={handleCounterChange}>
                <SelectTrigger id="counter-select">
                  <SelectValue placeholder="Pilih Loket" />
                </SelectTrigger>
                <SelectContent>
                  {state.counters.map(counter => (
                    <SelectItem key={counter.id} value={String(counter.id)}>{counter.name}</SelectItem>
                  ))}
                  {state.counters.length === 0 && <div className="p-4 text-center text-sm text-muted-foreground">Tidak ada loket tersedia.</div>}
                </SelectContent>
              </Select>
            </div>
            <Button size="lg" onClick={handleCallNext} style={{backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)'}} className="hover:opacity-90" disabled={state.counters.length === 0}>
              <Megaphone className="mr-2 h-5 w-5" />
              Panggil Berikutnya
            </Button>
            <Button size="lg" variant="secondary" onClick={markAsServed} disabled={!state.serving}>
              <Check className="mr-2 h-5 w-5" />
              Tandai Selesai
            </Button>
          </CardContent>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <RotateCcw className="mr-2 h-4 w-4" /> Reset Antrian
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Apakah Anda benar-benar yakin?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tindakan ini tidak bisa dibatalkan. Ini akan mereset seluruh antrian secara permanen, namun tidak akan menghapus daftar loket Anda.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction onClick={resetQueue}>Lanjutkan</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
