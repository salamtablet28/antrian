
'use client';

import { useQueueStore } from '@/hooks/use-queue-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Megaphone, RefreshCw, Check, Users, RotateCcw, Printer } from 'lucide-react';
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
      speak(`Nomor antrian, ${ticket.id.replace(/-/g, ' ')}, di loket ${state.counter}`);
    }
  };

  const handleRecall = () => {
    const ticket = recall();
    if (ticket && state) {
      speak(`Panggilan ulang untuk nomor antrian, ${ticket.id.replace(/-/g, ' ')}, di loket ${state.counter}`);
    }
  };

  const handleCounterChange = (value: string) => {
    const counterNumber = parseInt(value, 10);
    if (!isNaN(counterNumber)) {
      setCounter(counterNumber);
    }
  };

  if (!state) {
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
            <CardDescription>Nomor antrian yang sedang dilayani.</CardDescription>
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
                  <SelectItem value="1">Loket 1</SelectItem>
                  <SelectItem value="2">Loket 2</SelectItem>
                  <SelectItem value="3">Loket 3</SelectItem>
                  <SelectItem value="4">Loket 4</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="lg" onClick={handleCallNext} style={{backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)'}} className="hover:opacity-90">
              <Megaphone className="mr-2 h-5 w-5" />
              Panggil Berikutnya
            </Button>
            <Button size="lg" variant="secondary" onClick={markAsServed} disabled={!state.serving}>
              <Check className="mr-2 h-5 w-5" />
              Tandai Selesai
            </Button>
            <Card>
                <CardHeader className="flex-row items-center gap-4 space-y-0 pb-2">
                    <Printer className="h-6 w-6 text-muted-foreground" />
                    <CardTitle className='text-lg'>Pengaturan Printer</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="printer-select">Pilih Printer</Label>
                        <Select>
                            <SelectTrigger id="printer-select">
                                <SelectValue placeholder="Pilih printer..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="default">Printer Default</SelectItem>
                                <SelectItem value="thermal-80mm">Thermal 80mm</SelectItem>
                                <SelectItem value="dot-matrix">Dot Matrix</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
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
                    Tindakan ini tidak bisa dibatalkan. Ini akan mereset seluruh antrian secara permanen, termasuk tiket yang menunggu, sedang dilayani, dan sudah dilayani.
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
