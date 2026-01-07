
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Ticket } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';

type TicketPrintState = {
  generatedTicket: Ticket | null;
  setGeneratedTicket: (ticket: Ticket | null) => void;
  printTicket: () => void;
  corporateLogoUrl: string;
  sponsorLogoUrl: string;
};

// This hook manages the state for the printable ticket to decouple it from other components.
export const useTicketPrintStore = (() => {
  let generatedTicket: Ticket | null = null;
  let corporateLogoUrl = '';
  let sponsorLogoUrl = '';

  const listeners = new Set<(state: Omit<TicketPrintState, 'setGeneratedTicket' | 'printTicket'>) => void>();

  const setGeneratedTicket = (ticket: Ticket | null) => {
    generatedTicket = ticket;
    notifyListeners();
  };
  
  const loadLogos = () => {
     if (typeof window !== 'undefined') {
        const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
        const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
        corporateLogoUrl = savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '';
        sponsorLogoUrl = savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '';
     }
  };

  const notifyListeners = () => {
    loadLogos();
    for (const listener of listeners) {
      listener({ generatedTicket, corporateLogoUrl, sponsorLogoUrl });
    }
  };

  const printTicket = () => {
    if (typeof window !== 'undefined') {
      document.body.classList.add('printing-ticket');
      window.print();
      document.body.classList.remove('printing-ticket');
    }
  };

  // The actual hook that components will use
  return function useTicketPrintStore(): TicketPrintState {
    const [state, setState] = useState({ generatedTicket, corporateLogoUrl, sponsorLogoUrl });

    useEffect(() => {
      // Initial load of logos when component mounts
      loadLogos();
      // Set initial state
      setState({ generatedTicket, corporateLogoUrl, sponsorLogoUrl });

      const listener = (newState: Omit<TicketPrintState, 'setGeneratedTicket' | 'printTicket'>) => {
        setState(newState);
      };

      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }, []);

    return {
      ...state,
      setGeneratedTicket,
      printTicket,
    };
  };
})();
