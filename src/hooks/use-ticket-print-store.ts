
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Ad, Ticket } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';
const ADS_STORAGE_KEY = 'carouselAds';

type TicketPrintState = {
  ticketToPrint: Ticket | null;
  setTicketToPrint: (ticket: Ticket | null) => void;
  printTicket: () => void;
  corporateLogoUrl: string;
  sponsorLogoUrl: string;
  adImageUrl: string | null;
};

// This hook manages the state for the printable ticket to decouple it from other components.
export const useTicketPrintStore = (() => {
  let ticketToPrint: Ticket | null = null;
  let corporateLogoUrl = '';
  let sponsorLogoUrl = '';
  let adImageUrl: string | null = null;

  const listeners = new Set<(state: Omit<TicketPrintState, 'setTicketToPrint' | 'printTicket'>) => void>();

  const setTicketToPrint = (ticket: Ticket | null) => {
    ticketToPrint = ticket;
    notifyListeners();
  };
  
  const loadAssets = () => {
     if (typeof window !== 'undefined') {
        const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
        const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
        corporateLogoUrl = savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '';
        sponsorLogoUrl = savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '';
        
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
      listener({ ticketToPrint, corporateLogoUrl, sponsorLogoUrl, adImageUrl });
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
    const [state, setState] = useState({ ticketToPrint, corporateLogoUrl, sponsorLogoUrl, adImageUrl });

    useEffect(() => {
      // Initial load of assets when component mounts
      loadAssets();
      // Set initial state
      setState({ ticketToPrint, corporateLogoUrl, sponsorLogoUrl, adImageUrl });

      const listener = (newState: Omit<TicketPrintState, 'setTicketToPrint' | 'printTicket'>) => {
        setState(newState);
      };

      listeners.add(listener);

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === ADS_STORAGE_KEY) {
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
