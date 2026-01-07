
'use client';

import { useState, useEffect } from 'react';
import type { Ad, Ticket } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const INSTANCE_NAME_KEY = 'instanceName';
const ADS_STORAGE_KEY = 'carouselAds';

type TicketPrintState = {
  ticketToPrint: Ticket | null;
  setTicketToPrint: (ticket: Ticket | null) => void;
  printTicket: () => void;
  corporateLogoUrl: string;
  instanceName: string;
  adImageUrl: string | null;
};

// This hook manages the state for the printable ticket to decouple it from other components.
export const useTicketPrintStore = (() => {
  let ticketToPrint: Ticket | null = null;
  let corporateLogoUrl = '';
  let instanceName = 'QueueCaller';
  let adImageUrl: string | null = null;

  const listeners = new Set<(state: Omit<TicketPrintState, 'setTicketToPrint' | 'printTicket'>) => void>();

  const setTicketToPrint = (ticket: Ticket | null) => {
    ticketToPrint = ticket;
    notifyListeners();
  };
  
  const loadAssets = () => {
     if (typeof window !== 'undefined') {
        const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
        const savedInstanceName = localStorage.getItem(INSTANCE_NAME_KEY);
        corporateLogoUrl = savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '';
        instanceName = savedInstanceName || 'QueueCaller';
        
        try {
            const savedAdsRaw = localStorage.getItem(ADS_STORAGE_KEY);
            if (savedAdsRaw && savedAdsRaw !== 'undefined') {
                const ads: Ad[] = JSON.parse(savedAdsRaw);
                adImageUrl = ads.length > 0 ? ads[0].imageUrl : null;
            } else {
                const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
                adImageUrl = defaultAds.length > 0 ? defaultAds[0].imageUrl : null;
            }
        } catch (e) {
            console.error("Failed to load ads for print store", e);
            const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
            adImageUrl = defaultAds.length > 0 ? defaultAds[0].imageUrl : null;
        }
     }
  };

  const notifyListeners = () => {
    loadAssets();
    for (const listener of listeners) {
      listener({ ticketToPrint, corporateLogoUrl, instanceName, adImageUrl });
    }
  };

  const printTicket = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // The actual hook that components will use
  return function useTicketPrintStore(): TicketPrintState {
    const [state, setState] = useState({ ticketToPrint, corporateLogoUrl, instanceName, adImageUrl });

    useEffect(() => {
      // Initial load of assets when component mounts
      loadAssets();
      // Set initial state
      setState({ ticketToPrint, corporateLogoUrl, instanceName, adImageUrl });

      const listener = (newState: Omit<TicketPrintState, 'setTicketToPrint' | 'printTicket'>) => {
        setState(newState);
      };

      listeners.add(listener);

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === ADS_STORAGE_KEY || e.key === INSTANCE_NAME_KEY || e.key === CORPORATE_LOGO_KEY) {
            loadAssets();
            notifyListeners();
        }
      };

      window.addEventListener('storage', handleStorageChange);

      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', handleStorageChange);
      };
    }, []);

    return {
      ...state,
      setTicketToPrint,
      printTicket,
    };
  };
})();
