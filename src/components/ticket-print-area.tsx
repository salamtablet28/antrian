
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTicketPrintStore } from '@/hooks/use-ticket-print-store';

export function TicketPrintArea() {
    const { ticketToPrint, corporateLogoUrl, sponsorLogoUrl, adImageUrl } = useTicketPrintStore();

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
                
                <div className="flex flex-col items-center justify-center w-full">
                    <p className="text-sm">Nomor Antrian Anda</p>
                    <p className="text-6xl font-bold my-2">
                        {ticketToPrint.id}
                    </p>
                    <p className="text-sm font-semibold">Harap tunggu nomor Anda dipanggil.</p>
                </div>

                 {adImageUrl && (
                    <div className="w-full my-3">
                        <Image
                            src={adImageUrl}
                            alt="Advertisement"
                            width={180}
                            height={100}
                            className="object-contain w-full h-auto"
                            unoptimized
                        />
                    </div>
                )}

                <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-3 border-t border-black border-dashed w-full pt-2">
                    <p className="text-[10px] font-semibold">Supported by:</p>
                    {sponsorLogoUrl && (
                        <Image 
                            src={sponsorLogoUrl} 
                            alt="Sponsor Logo" 
                            width={100} 
                            height={30} 
                            className="object-contain"
                            unoptimized
                        />
                    )}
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
