
'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  doc,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import type { QueueState, Ticket } from '@/lib/types';
import { useToast } from './use-toast';
import { useFirestore } from '@/firebase/provider';

const QUEUE_DOC_ID = 'live_queue';
const QUEUE_COLLECTION_ID = 'queues';

const getInitialState = (): QueueState => ({
  waiting: [],
  serving: null,
  served: [],
  lastNumber: 0,
  prefix: 'A',
  counter: 1,
});

export function useQueueStore() {
  const firestore = useFirestore();
  const [state, setState] = useState<QueueState | null>(null);
  const { toast } = useToast();

  const queueDocRef = doc(firestore, QUEUE_COLLECTION_ID, QUEUE_DOC_ID);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      queueDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setState(docSnap.data() as QueueState);
        } else {
          // If document doesn't exist, create it with initial state
          const initialState = getInitialState();
          const batch = writeBatch(firestore);
          batch.set(queueDocRef, initialState);
          batch.commit().then(() => setState(initialState));
        }
      },
      (error) => {
        console.error('Error listening to queue state:', error);
        toast({
          variant: 'destructive',
          title: 'Koneksi Gagal',
          description: 'Tidak dapat terhubung ke data antrian.',
        });
      }
    );

    return () => unsubscribe();
  }, [toast, queueDocRef, firestore]);
  
  const takeTicket = useCallback(async (): Promise<Ticket | null> => {
    if (!state) return null;

    const newNumber = state.lastNumber + 1;
    const newTicketId = `${state.prefix}-${String(newNumber).padStart(3, '0')}`;
    const newTicket: Ticket = { id: newTicketId, timestamp: Date.now() };
    
    const batch = writeBatch(firestore);
    batch.update(queueDocRef, {
        lastNumber: newNumber,
        waiting: [...state.waiting, newTicket],
    });

    try {
        await batch.commit();
        return newTicket;
    } catch (error) {
        console.error('Failed to take ticket:', error);
        toast({
            variant: 'destructive',
            title: 'Gagal Mengambil Tiket',
            description: 'Terjadi kesalahan saat mengambil nomor antrian.',
        });
        return null;
    }
}, [state, queueDocRef, toast, firestore]);


const callNext = useCallback(async (): Promise<Ticket | null> => {
    if (!state) return null;
    if (state.waiting.length === 0) {
      toast({
        title: 'Antrian kosong',
        description: 'Tidak ada pelanggan yang menunggu.',
      });
      return null;
    }
    
    const [nextTicket, ...remainingWaiting] = state.waiting;
    const newServed = state.serving ? [...state.served, state.serving] : state.served;

    const batch = writeBatch(firestore);
    batch.update(queueDocRef, {
        waiting: remainingWaiting,
        serving: nextTicket,
        served: newServed,
    });
    
    try {
        await batch.commit();
        return nextTicket;
    } catch (error) {
        console.error('Failed to call next ticket:', error);
        toast({
            variant: 'destructive',
            title: 'Gagal Memanggil',
            description: 'Terjadi kesalahan saat memanggil antrian berikutnya.',
        });
        return null;
    }

  }, [state, queueDocRef, toast, firestore]);
  

  const recall = useCallback((): Ticket | null => {
    if (!state || !state.serving) {
      toast({
        title: 'Tidak ada yang bisa dipanggil ulang',
        description: 'Tidak ada pelanggan yang sedang dilayani saat ini.',
      });
      return null;
    }
    return state.serving;
  }, [state, toast]);

  const markAsServed = useCallback(async () => {
    if (!state || !state.serving) {
       toast({
        title: 'Tidak ada yang bisa ditandai selesai',
        description: 'Tidak ada pelanggan yang sedang dilayani saat ini.',
      });
      return;
    };

    const servedTicketId = state.serving.id;
    const batch = writeBatch(firestore);
    batch.update(queueDocRef, {
        serving: null,
    });
    
    try {
        await batch.commit();
        toast({
          title: `Tiket ${servedTicketId} selesai dilayani`,
          variant: 'default',
        });
    } catch (error) {
        console.error('Failed to mark as served:', error);
        toast({
            variant: 'destructive',
            title: 'Gagal Menyelesaikan',
            description: 'Terjadi kesalahan saat menyelesaikan antrian.',
        });
    }
  }, [state, queueDocRef, toast, firestore]);


  const resetQueue = useCallback(async () => {
    const initialState = getInitialState();
    const batch = writeBatch(firestore);
    batch.set(queueDocRef, initialState);

    try {
        await batch.commit();
        toast({
            title: 'Antrian Direset',
            description: 'Antrian telah dikosongkan.',
            variant: 'destructive',
        });
    } catch (error) {
        console.error('Failed to reset queue:', error);
        toast({
            variant: 'destructive',
            title: 'Gagal Mereset',
            description: 'Terjadi kesalahan saat mereset antrian.',
        });
    }
  }, [queueDocRef, toast, firestore]);
  
  const setCounter = useCallback(async (counter: number) => {
    if (!state) return;
    const batch = writeBatch(firestore);
    batch.update(queueDocRef, { counter });
    
    try {
        await batch.commit();
    } catch (error) {
        console.error('Failed to set counter:', error);
        toast({
            variant: 'destructive',
            title: 'Gagal Mengatur Loket',
            description: 'Terjadi kesalahan saat mengatur nomor loket.',
        });
    }
  }, [state, queueDocRef, toast, firestore]);

  return { state, takeTicket, callNext, recall, markAsServed, resetQueue, setCounter };
}
