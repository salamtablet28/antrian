
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTicketPrintStore } from '@/hooks/use-ticket-print-store';

export function TicketPrintArea() {
    const { ticketToPrint, corporateLogoUrl, sponsorLogoUrl, adImageUrl } = useTicketPrintStore();

    if (!ticketToPrint) {
        return null; 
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
                
                <div className="flex flex-col items-center justify-center flex-grow w-full">
                    <p className="text-lg">Nomor Antrian Anda</p>
                    <div className="flex items-center justify-center w-full my-2">
                        {adImageUrl && (
                             <div className="w-[40%] flex-shrink-0 pr-2">
                                <Image
                                    src={adImageUrl}
                                    alt="Advertisement"
                                    width={120}
                                    height={120}
                                    className="object-contain w-full h-auto"
                                    unoptimized
                                />
                            </div>
                        )}
                        <p className="text-8xl font-bold tracking-wider flex-grow">
                            {ticketToPrint.id}
                        </p>
                    </div>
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
                    <p className="text-xs pt-1 text-muted-foreground">Layanan ini menggunakan Bahasa Indonesia & Bahasa Daerah Palembang</p>
                    <p className="text-xs pt-2">{new Date(ticketToPrint.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'medium' })}</p>
                </div>
            </div>
        </div>
    );
}
