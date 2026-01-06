
'use client';
import { useState, useEffect, useCallback } from 'react';
import type { QueueState, Ticket } from '@/lib/types';
import { useToast } from './use-toast';

const QUEUE_STORAGE_KEY = 'queueState';

const getInitialState = (): QueueState => ({
  waiting: [],
  serving: null,
  served: [],
  lastNumber: 0,
  prefix: 'A',
  counter: 1,
});

export function useQueueStore() {
  const [state, setState] = useState<QueueState | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (storedState) {
        setState(JSON.parse(storedState));
      } else {
        setState(getInitialState());
      }
    } catch (error) {
      console.error('Could not load state from localStorage', error);
      setState(getInitialState());
    }
  }, []);

  const updateState = (newState: QueueState) => {
    setState(newState);
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(newState));
    } catch (error) {
      console.error('Could not save state to localStorage', error);
    }
  };

  const takeTicket = useCallback(async (): Promise<Ticket | null> => {
    if (!state) return null;

    const newNumber = state.lastNumber + 1;
    const newTicketId = `${state.prefix}-${String(newNumber).padStart(3, '0')}`;
    const newTicket: Ticket = { id: newTicketId, timestamp: Date.now() };

    const newState: QueueState = {
      ...state,
      lastNumber: newNumber,
      waiting: [...state.waiting, newTicket],
    };
    
    updateState(newState);
    return newTicket;
  }, [state]);

  const callNext = useCallback(async (): Promise<Ticket | null> => {
    if (!state) return null;
    if (state.waiting.length === 0) {
      toast({
        title: 'Antrian kosong',
        description: 'Tidak ada pelanggan yang menunggu.',
      });
      return null;
    }

    // Move current serving to served if it exists
    const newServed = state.serving ? [...state.served, { ...state.serving, serviceEndTime: Date.now() }] : state.served;

    const [nextTicket, ...remainingWaiting] = state.waiting;
    
    const ticketToServe: Ticket = {
      ...nextTicket,
      serviceStartTime: Date.now(),
      servedByCounter: state.counter,
    };

    const newState: QueueState = {
      ...state,
      waiting: remainingWaiting,
      serving: ticketToServe,
      served: newServed,
    };

    updateState(newState);
    return ticketToServe;
  }, [state, toast]);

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
    }

    const servedTicket = { 
      ...state.serving, 
      serviceEndTime: Date.now(),
    };
    const servedTicketId = servedTicket.id;

    const newState: QueueState = {
      ...state,
      serving: null,
      served: [...state.served, servedTicket],
    };
    
    updateState(newState);
    toast({
      title: `Tiket ${servedTicketId} selesai dilayani`,
      variant: 'default',
    });
  }, [state, toast]);

  const resetQueue = useCallback(async () => {
    const initialState = getInitialState();
    updateState(initialState);
    toast({
      title: 'Antrian Direset',
      description: 'Antrian telah dikosongkan.',
      variant: 'destructive',
    });
  }, [toast]);

  const setCounter = useCallback(async (counter: number) => {
    if (!state) return;
    const newState = { ...state, counter };
    updateState(newState);
  }, [state]);

  return { state, takeTicket, callNext, recall, markAsServed, resetQueue, setCounter };
}
