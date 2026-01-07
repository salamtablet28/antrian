
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTicketPrintStore } from '@/hooks/use-ticket-print-store';

export function TicketPrintArea() {
    const { ticketToPrint, corporateLogoUrl, sponsorLogoUrl } = useTicketPrintStore();

    // The component is always in the DOM in layout.tsx, but is hidden by default with CSS.
    // It's made visible only during printing.
    if (!ticketToPrint) {
        return null; // Don't render anything if there's no ticket to print yet.
    }

    return (
        <div className="printable-area">
            <div 
                className="w-[320px] h-[520px] border-2 border-dashed border-black bg-white text-black flex flex-col items-center text-center p-6"
            >
                <div className="flex-shrink-0 mb-4">
                    {corporateLogoUrl && (
                        <Image 
                            src={corporateLogoUrl} 
                            alt="Corporate Logo" 
                            width={100} 
                            height={100} 
                            className="object-contain"
                            unoptimized
                        />
                    )}
                </div>
                
                <div className="flex flex-col items-center justify-center flex-grow gap-2">
                    <p className="text-lg">Nomor Antrian Anda</p>
                    <p className="text-8xl font-bold tracking-wider">
                        {ticketToPrint.id}
                    </p>
                    <p className="text-base">Harap tunggu nomor Anda dipanggil.</p>
                </div>

                <div className="flex flex-col items-center gap-2 flex-shrink-0 mt-4">
                    <p className="text-xs font-semibold">Supported by:</p>
                    {sponsorLogoUrl && (
                        <Image 
                            src={sponsorLogoUrl} 
                            alt="Sponsor Logo" 
                            width={120} 
                            height={40} 
                            className="object-contain"
                            unoptimized
                        />
                    )}
                    <p className='font-bold text-[#E62828]'>
                        Universitas Mahakarya Asia
                    </p>
                    <Link href="https://www.unmaha.ac.id" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#E62828]">
                        www.unmaha.ac.id
                    </Link>
                    <p className="text-xs pt-2">{new Date(ticketToPrint.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'medium' })}</p>
                </div>
            </div>
        </div>
    );
}
