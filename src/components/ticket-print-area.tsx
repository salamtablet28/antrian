
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTicketPrintStore } from '@/hooks/use-ticket-print-store';

export function TicketPrintArea() {
    const { ticketToPrint, corporateLogoUrl } = useTicketPrintStore();

    if (!ticketToPrint) {
        return null; 
    }

    // Thermal printer paper width is around 220px for 60mm
    return (
        <div className="printable-area">
            <div 
                className="w-[220px] bg-white text-black flex flex-col items-center text-center p-2 font-mono"
            >
                <div className="flex-shrink-0 mb-2">
                    {corporateLogoUrl && (
                        <Image 
                            src={corporateLogoUrl} 
                            alt="Corporate Logo" 
                            width={80} 
                            height={80} 
                            className="object-contain"
                            unoptimized
                        />
                    )}
                </div>
                
                <div className="flex flex-col items-center justify-center w-full my-2 border-y border-dashed border-black py-3">
                    <p className="text-sm">Nomor Antrian Anda</p>
                    <p className="text-6xl font-bold my-2">
                        {ticketToPrint.id}
                    </p>
                    <p className="text-sm font-semibold">Harap tunggu nomor Anda dipanggil.</p>
                </div>

                <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-2">
                    <p className="text-[10px] font-semibold">Didukung oleh:</p>
                    <p className='font-bold text-[11px] text-[#E62828]'>
                        Universitas Mahakarya Asia
                    </p>
                    <Link href="https://www.unmaha.ac.id" target="_blank" rel="noopener noreferrer" className="text-[10px] font-semibold text-[#E62828]">
                        www.unmaha.ac.id
                    </Link>
                    <p className="text-[10px] pt-1">{new Date(ticketToPrint.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'medium' })}</p>
                </div>
            </div>
        </div>
    );
}
