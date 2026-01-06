export interface Ticket {
  id: string;
  timestamp: number; // Waktu tiket diambil
  serviceStartTime?: number; // Waktu mulai dilayani
  serviceEndTime?: number; // Waktu selesai dilayani
  servedByCounter?: number; // Loket yang melayani
}

export interface QueueState {
  waiting: Ticket[];
  serving: Ticket | null;
  served: Ticket[];
  lastNumber: number;
  prefix: 'A' | 'B' | 'C';
  counter: number;
}

export interface Ad {
  id: string;
  imageUrl: string;
  description: string;
  imageHint?: string;
}
