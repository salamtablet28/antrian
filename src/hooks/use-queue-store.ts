'use client';

import { useState, useEffect, useCallback } from 'react';
import type { QueueState, Ticket } from '@/lib/types';
import { useToast } from './use-toast';

const STORAGE_KEY = 'queue-caller-state';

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

  const setAndStoreState = useCallback((newState: QueueState) => {
    setState(newState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (error) {
      console.error('Failed to save queue state to localStorage', error);
    }
  }, []);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem(STORAGE_KEY);
      if (storedState) {
        setState(JSON.parse(storedState));
      } else {
        setAndStoreState(getInitialState());
      }
    } catch (error) {
      console.error('Failed to parse queue state from localStorage', error);
      setAndStoreState(getInitialState());
    }
  }, [setAndStoreState]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          setState(JSON.parse(event.newValue));
        } catch (error) {
          console.error('Failed to parse updated queue state', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const takeTicket = useCallback((): Ticket | null => {
    if (!state) return null;
    const newNumber = state.lastNumber + 1;
    const newTicketId = `${state.prefix}-${String(newNumber).padStart(3, '0')}`;
    const newTicket: Ticket = { id: newTicketId, timestamp: Date.now() };

    setAndStoreState({
      ...state,
      lastNumber: newNumber,
      waiting: [...state.waiting, newTicket],
    });
    return newTicket;
  }, [state, setAndStoreState]);

  const callNext = useCallback((): Ticket | null => {
    if (!state) return null;
    if (state.waiting.length === 0) {
      toast({
        title: 'Queue is empty',
        description: 'There are no customers waiting.',
      });
      return null;
    }
    const [nextTicket, ...remainingWaiting] = state.waiting;
    const newServed = state.serving ? [...state.served, state.serving] : state.served;

    setAndStoreState({
      ...state,
      waiting: remainingWaiting,
      serving: nextTicket,
      served: newServed,
    });
    return nextTicket;
  }, [state, setAndStoreState, toast]);

  const recall = useCallback((): Ticket | null => {
    if (!state || !state.serving) {
      toast({
        title: 'Nothing to recall',
        description: 'No customer is currently being served.',
      });
      return null;
    }
    return state.serving;
  }, [state, toast]);

  const markAsServed = useCallback(() => {
    if (!state || !state.serving) {
       toast({
        title: 'Nothing to mark as served',
        description: 'No customer is currently being served.',
      });
      return;
    };
    setAndStoreState({
      ...state,
      serving: null,
    });
    toast({
      title: `Ticket ${state.serving.id} served`,
      variant: 'default',
    });
  }, [state, setAndStoreState, toast]);

  const resetQueue = useCallback(() => {
    setAndStoreState(getInitialState());
    toast({
      title: 'Queue Reset',
      description: 'The queue has been cleared.',
      variant: 'destructive',
    });
  }, [setAndStoreState, toast]);

  return { state, takeTicket, callNext, recall, markAsServed, resetQueue };
}
