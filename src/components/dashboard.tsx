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

export default function Dashboard() {
  const { state, callNext, recall, markAsServed, resetQueue } = useQueueStore();

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    } else {
      console.log('Text-to-speech not supported in this browser.');
    }
  };

  const handleCallNext = () => {
    const ticket = callNext();
    if (ticket && state) {
      speak(`Now serving ticket, ${ticket.id.replace(/-/g, ' ')}, at counter ${state.counter}`);
    }
  };

  const handleRecall = () => {
    const ticket = recall();
    if (ticket && state) {
      speak(`Calling again for ticket, ${ticket.id.replace(/-/g, ' ')}, at counter ${state.counter}`);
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
            <CardTitle className="text-2xl">Now Serving</CardTitle>
            <CardDescription>The current ticket being attended to.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-8xl font-bold text-primary h-28 flex items-center justify-center">
              {state.serving ? state.serving.id : '-'}
            </p>
          </CardContent>
          <CardFooter className="justify-center">
             <Button onClick={handleRecall} disabled={!state.serving} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Recall Number
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="shadow-md">
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle>Waiting Queue</CardTitle>
              <CardDescription>There are {state.waiting.length} people waiting.</CardDescription>
            </div>
            <Users className="h-8 w-8 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-72">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Ticket Number</TableHead>
                    <TableHead>Time</TableHead>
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
                        The waiting queue is empty.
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
            <CardTitle>Controls</CardTitle>
            <CardDescription>Manage the queue flow.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button size="lg" onClick={handleCallNext} style={{backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)'}} className="hover:opacity-90">
              <Megaphone className="mr-2 h-5 w-5" />
              Call Next Ticket
            </Button>
            <Button size="lg" variant="secondary" onClick={markAsServed} disabled={!state.serving}>
              <Check className="mr-2 h-5 w-5" />
              Mark as Served
            </Button>
          </CardContent>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <RotateCcw className="mr-2 h-4 w-4" /> Reset Queue
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently reset the entire queue, including waiting, serving, and served tickets.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={resetQueue}>Continue</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
