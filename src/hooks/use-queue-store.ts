
'use client';
import { useState, useEffect, useCallback } from 'react';
import type { QueueState, Ticket, Counter } from '@/lib/types';
import { useToast } from './use-toast';

const QUEUE_STORAGE_KEY = 'queueState';
const COUNTERS_STORAGE_KEY = 'countersList';


const defaultCounters: Counter[] = [
    { id: 1, name: 'Loket 1' },
    { id: 2, name: 'Loket 2' },
    { id: 3, name: 'Loket 3' },
    { id: 4, name: 'Loket 4' },
];


const getInitialState = (): QueueState => {
  let counters = defaultCounters;
  if (typeof window !== 'undefined') {
    try {
      const savedCounters = localStorage.getItem(COUNTERS_STORAGE_KEY);
      if (savedCounters && savedCounters !== 'undefined') {
        counters = JSON.parse(savedCounters);
      }
    } catch (e) {
        console.error("Failed to parse counters from localStorage", e);
        // Fallback to default counters if parsing fails
        counters = defaultCounters;
    }
  }

  return {
    waiting: [],
    serving: null,
    served: [],
    lastNumber: 0,
    prefix: 'A',
    counter: counters[0]?.id || 1,
    counters: counters,
  };
};

export function useQueueStore() {
  const [state, setState] = useState<QueueState | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(QUEUE_STORAGE_KEY);
      const storedCounters = localStorage.getItem(COUNTERS_STORAGE_KEY);
      
      let initialState = getInitialState();

      if (storedState) {
        const parsedState = JSON.parse(storedState);
        // Ensure counters are up-to-date from their own storage
        if(storedCounters && storedCounters !== 'undefined') {
            try {
              parsedState.counters = JSON.parse(storedCounters);
              // check if the currently selected counter still exists
              if (!parsedState.counters.some((c: Counter) => c.id === parsedState.counter)) {
                  parsedState.counter = parsedState.counters[0]?.id || 1;
              }
            } catch (e) {
                console.error("Failed to parse counters from localStorage in initial load", e);
                // Keep default counters from getInitialState
            }
        }
        setState(parsedState);
      } else {
        if(storedCounters && storedCounters !== 'undefined') {
            try {
              initialState.counters = JSON.parse(storedCounters);
              initialState.counter = initialState.counters[0]?.id || 1;
            } catch(e) {
                 console.error("Failed to parse counters from localStorage for new state", e);
            }
        }
        setState(initialState);
      }

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === COUNTERS_STORAGE_KEY && e.newValue && e.newValue !== 'undefined') {
           setState(prevState => {
            if (!prevState) return null;
            try {
                const newCounters: Counter[] = JSON.parse(e.newValue || '[]');
                const counterExists = newCounters.some(c => c.id === prevState.counter);
                return {
                    ...prevState,
                    counters: newCounters,
                    counter: counterExists ? prevState.counter : (newCounters[0]?.id || 1)
                }
            } catch (err) {
                console.error("Failed to parse new counters from storage event", err);
                return prevState;
            }
           });
        }
      };

      window.addEventListener('storage', handleStorageChange);
      return () => {
        window.removeEventListener('storage', handleStorageChange);
      };


    } catch (error) {
      console.error('Could not load state from localStorage', error);
      setState(getInitialState());
    }
  }, []);

  const updateState = (newState: QueueState) => {
    setState(newState);
    try {
      // We store counters separately to avoid them being overwritten by queue resets.
      const { counters, ...queueData } = newState;
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queueData));
      localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(counters));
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

    const newServed = state.serving ? [...state.served, { ...state.serving, serviceEndTime: Date.now() }] : state.served;

    const [nextTicket, ...remainingWaiting] = state.waiting;
    
    const currentCounterName = state.counters.find(c => c.id === state.counter)?.name || state.counter;

    const ticketToServe: Ticket = {
      ...nextTicket,
      serviceStartTime: Date.now(),
      servedByCounter: currentCounterName,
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
    const currentCounterName = state.counters.find(c => c.id === state.counter)?.name || state.counter;
    return {...state.serving, servedByCounter: currentCounterName};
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
    if(!state) return;
    // We preserve the counters and the selected counter on reset.
    const newState = {
        ...getInitialState(),
        counters: state.counters,
        counter: state.counter,
    };
    updateState(newState);
    toast({
      title: 'Antrian Direset',
      description: 'Antrian telah dikosongkan (daftar loket tidak berubah).',
      variant: 'destructive',
    });
  }, [state, toast]);

  const setCounter = useCallback(async (counterId: number | string) => {
    if (!state) return;
    const newState = { ...state, counter: counterId };
    updateState(newState);
  }, [state]);

  return { state, takeTicket, callNext, recall, markAsServed, resetQueue, setCounter };
}
