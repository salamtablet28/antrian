
'use client';
import { useState, useEffect, useCallback } from 'react';
import type { QueueState, Ticket, Counter } from '@/lib/types';
import { useToast } from './use-toast';
import { getInitialState, updateState } from '@/lib/queue-actions';

const QUEUE_STORAGE_KEY = 'queueState';
const COUNTERS_STORAGE_KEY = 'countersList';


export function useQueueStore() {
  const [state, setState] = useState<QueueState | null>(null);
  const { toast } = useToast();

  const loadState = useCallback(() => {
    const currentState = getInitialState();
    setState(currentState);
  }, []);

  useEffect(() => {
    loadState(); // Load initial state
    
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === QUEUE_STORAGE_KEY || e.key === COUNTERS_STORAGE_KEY) {
           loadState(); // Reload state from storage
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadState]);


  const callNext = useCallback(async (): Promise<Ticket | null> => {
    const currentState = getInitialState();
    if (currentState.waiting.length === 0) {
      toast({
        title: 'Antrian kosong',
        description: 'Tidak ada pelanggan yang menunggu.',
      });
      return null;
    }

    const newServed = currentState.serving ? [...currentState.served, { ...currentState.serving, serviceEndTime: Date.now() }] : currentState.served;

    const [nextTicket, ...remainingWaiting] = currentState.waiting;
    
    const counterId = currentState.counter;
    const currentCounter = currentState.counters.find(c => c.id === counterId);
    const currentCounterName = currentCounter?.name || counterId;

    const ticketToServe: Ticket = {
      ...nextTicket,
      serviceStartTime: Date.now(),
      servedByCounter: currentCounterName,
    };

    const newState: QueueState = {
      ...currentState,
      waiting: remainingWaiting,
      serving: ticketToServe,
      served: newServed,
    };

    updateState(newState);
    setState(newState);
    return ticketToServe;
  }, [toast]);

  const recall = useCallback((): Ticket | null => {
    const currentState = getInitialState();
    if (!currentState.serving) {
      toast({
        title: 'Tidak ada yang bisa dipanggil ulang',
        description: 'Tidak ada pelanggan yang sedang dilayani saat ini.',
      });
      return null;
    }
    const counterId = currentState.counter;
    const currentCounter = currentState.counters.find(c => c.id === counterId);
    const currentCounterName = currentCounter?.name || counterId;
    
    return {...currentState.serving, servedByCounter: currentCounterName};
  }, [toast]);

  const markAsServed = useCallback(async () => {
    const currentState = getInitialState();
    if (!currentState.serving) {
      toast({
        title: 'Tidak ada yang bisa ditandai selesai',
        description: 'Tidak ada pelanggan yang sedang dilayani saat ini.',
      });
      return;
    }

    const servedTicket = { 
      ...currentState.serving, 
      serviceEndTime: Date.now(),
    };
    const servedTicketId = servedTicket.id;

    const newState: QueueState = {
      ...currentState,
      serving: null,
      served: [...currentState.served, servedTicket],
    };
    
    updateState(newState);
    setState(newState);

    toast({
      title: `Tiket ${servedTicketId} selesai dilayani`,
      variant: 'default',
    });
  }, [toast]);

  const resetQueue = useCallback(async () => {
    const currentState = getInitialState();
    // We preserve the counters and the selected counter on reset.
    const newCounters = currentState.counters;
    const newCounterSelection = currentState.counter;
    
    let clearedState = getInitialState(true); // get a fresh state
    clearedState.counters = newCounters;
    clearedState.counter = newCounterSelection;
    
    updateState(clearedState);
    setState(clearedState);

    toast({
      title: 'Antrian Direset',
      description: 'Antrian telah dikosongkan (daftar loket tidak berubah).',
      variant: 'destructive',
    });
  }, [toast]);

  const setCounter = useCallback(async (counterId: number | string) => {
    const currentState = getInitialState();
    const newState = { ...currentState, counter: counterId };
    updateState(newState);
    setState(newState);
  }, []);

  // note: takeTicket is not here because it's a pure function in queue-actions
  return { state, callNext, recall, markAsServed, resetQueue, setCounter };
}

    