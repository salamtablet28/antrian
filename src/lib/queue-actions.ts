
import type { QueueState, Ticket, Counter } from '@/lib/types';

const QUEUE_STORAGE_KEY = 'queueState';
const COUNTERS_STORAGE_KEY = 'countersList';

const defaultCounters: Counter[] = [
    { id: 1, name: 'Loket 1' },
    { id: 2, name: 'Loket 2' },
    { id: 3, name: 'Loket 3' },
    { id: 4, name: 'Loket 4' },
];

const initialQueueState: Omit<QueueState, 'counters' | 'counter'> = {
    waiting: [],
    serving: null,
    served: [],
    lastNumber: 0,
    prefix: 'A',
};

// This function is now the single source of truth for getting the current state from localStorage.
export const getInitialState = (forceFresh = false): QueueState => {
  if (typeof window === 'undefined') {
    return { ...initialQueueState, counters: defaultCounters, counter: 1 };
  }

  let counters = defaultCounters;
  try {
    const savedCounters = localStorage.getItem(COUNTERS_STORAGE_KEY);
    if (savedCounters && savedCounters !== 'undefined') {
      counters = JSON.parse(savedCounters);
    }
  } catch (e) {
    console.error("Failed to parse counters from localStorage", e);
  }

  let selectedCounter = counters[0]?.id || 1;

  if (forceFresh) {
      return {
          ...initialQueueState,
          counters,
          counter: selectedCounter,
      };
  }

  try {
    const storedState = localStorage.getItem(QUEUE_STORAGE_KEY);
    if (storedState) {
      const parsedState = JSON.parse(storedState);
      
      // Ensure counters are up-to-date
      parsedState.counters = counters;
      
      // check if the currently selected counter still exists
      if (!parsedState.counters.some((c: Counter) => c.id === parsedState.counter)) {
          parsedState.counter = counters[0]?.id || 1;
      }
      return parsedState;
    }
  } catch (error) {
    console.error('Could not load state from localStorage', error);
  }

  return { ...initialQueueState, counters, counter: selectedCounter };
};

export const updateState = (newState: QueueState) => {
    if (typeof window === 'undefined') return;
    try {
      // We store counters separately to avoid them being overwritten by queue resets.
      const { counters, ...queueData } = newState;
      const queueDataString = JSON.stringify(queueData);
      localStorage.setItem(QUEUE_STORAGE_KEY, queueDataString);
      localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(counters));

      // Manually dispatch a storage event for the current window to react immediately
      window.dispatchEvent(new StorageEvent('storage', {
          key: QUEUE_STORAGE_KEY,
          newValue: queueDataString
      }));
    } catch (error) {
      console.error('Could not save state to localStorage', error);
    }
};


export const takeTicket = (): Ticket | null => {
    if (typeof window === 'undefined') return null;

    const state = getInitialState();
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
};

    