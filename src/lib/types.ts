export interface Ticket {
  id: string;
  timestamp: number; // Waktu tiket diambil
  serviceStartTime?: number; // Waktu mulai dilayani
  serviceEndTime?: number; // Waktu selesai dilayani
  servedByCounter?: number | string; // Loket yang melayani
}

export interface Counter {
  id: number;
  name: string;
}

export interface QueueState {
  waiting: Ticket[];
  serving: Ticket | null;
  served: Ticket[];
  lastNumber: number;
  prefix: 'A' | 'B' | 'C';
  counter: number | string;
  counters: Counter[];
}

export interface Ad {
  id: string;
  imageUrl: string;
  description: string;
  imageHint?: string;
}
