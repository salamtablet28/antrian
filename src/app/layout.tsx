
'use client';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/header';
import { TicketPrintArea } from '@/components/ticket-print-area';
import { useEffect, useState } from 'react';

const INSTANCE_NAME_KEY = 'instanceName';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [instanceName, setInstanceName] = useState('QueueCaller');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const updateTitle = () => {
      const savedInstanceName = localStorage.getItem(INSTANCE_NAME_KEY);
      const newName = savedInstanceName || 'QueueCaller';
      setInstanceName(newName);
      document.title = newName;
    };

    updateTitle();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === INSTANCE_NAME_KEY) {
        updateTitle();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);

    return () => {
       window.removeEventListener('storage', handleStorageChange);
    }
  }, [isMounted]);

  return (
    <html lang="en" className="h-full">
      <head>
        <title>{instanceName}</title>
        <meta name="description" content={`${instanceName} - A modern queue management system.`} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased min-h-screen flex flex-col fullscreen:bg-background h-full">
        {/* The printable area for the ticket is moved here, outside the main content flow */}
        <TicketPrintArea />
        
        <Header />
        <main id="printable-report-container" className="flex-grow container mx-auto p-4 md:p-8 fullscreen:p-0 fullscreen:max-w-full fullscreen:mx-0 flex flex-col">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
