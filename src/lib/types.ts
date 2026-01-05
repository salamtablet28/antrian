export interface Ticket {
  id: string;
  timestamp: number;
}

export interface QueueState {
  waiting: Ticket[];
  serving: Ticket | null;
  served: Ticket[];
  lastNumber: number;
  prefix: 'A' | 'B' | 'C';
  counter: number;
}
