
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Counter } from '@/lib/types';
import { PlusCircle, Trash2 } from 'lucide-react';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';
const COUNTERS_STORAGE_KEY = 'countersList';
const INSTANCE_NAME_KEY = 'instanceName';

const defaultCounters: Counter[] = [
    { id: 1, name: 'Loket 1' },
    { id: 2, name: 'Loket 2' },
    { id: 3, name: 'Loket 3' },
    { id: 4, name: 'Loket 4' },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [corporateLogo, setCorporateLogo] = useState<string>('');
  const [sponsorLogo, setSponsorLogo] = useState<string>('');
  const [instanceName, setInstanceName] = useState('QueueCaller');
  const [corporateLogoPreview, setCorporateLogoPreview] = useState<string>('');
  const [sponsorLogoPreview, setSponsorLogoPreview] = useState<string>('');

  const [counters, setCounters] = useState<Counter[]>([]);
  const [newCounterName, setNewCounterName] = useState('');

  useEffect(() => {
    const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
    const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);
    const savedCounters = localStorage.getItem(COUNTERS_STORAGE_KEY);
    const savedInstanceName = localStorage.getItem(INSTANCE_NAME_KEY);

    const initialCorporate = savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '';
    const initialSponsor = savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '';

    setCorporateLogo(initialCorporate);
    setCorporateLogoPreview(initialCorporate);
    setSponsorLogo(initialSponsor);
    setSponsorLogoPreview(initialSponsor);
    setInstanceName(savedInstanceName || 'QueueCaller');

    if (savedCounters) {
        setCounters(JSON.parse(savedCounters));
    } else {
        setCounters(defaultCounters);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setPreview: React.Dispatch<React.SetStateAction<string>>, setLogo: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreview(base64String);
        setLogo(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCounter = () => {
    if (newCounterName.trim() === '') {
        toast({ title: "Nama loket tidak boleh kosong", variant: "destructive" });
        return;
    }
    const newCounter: Counter = {
        id: Date.now(),
        name: newCounterName.trim(),
    };
    setCounters(prev => [...prev, newCounter]);
    setNewCounterName('');
  };

  const handleRemoveCounter = (id: number) => {
    if (counters.length <= 1) {
        toast({ title: "Harus ada minimal satu loket", variant: "destructive" });
        return;
    }
    setCounters(prev => prev.filter(c => c.id !== id));
  };

  const handleSave = () => {
    localStorage.setItem(CORPORATE_LOGO_KEY, corporateLogo);
    localStorage.setItem(SPONSOR_LOGO_KEY, sponsorLogo);
    localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(counters));
    localStorage.setItem(INSTANCE_NAME_KEY, instanceName);
    toast({
      title: 'Pengaturan Disimpan!',
      description: 'Pengaturan umum telah berhasil diperbarui.',
    });
    // This will trigger the useEffect in useQueueStore to update the state
    window.dispatchEvent(new StorageEvent('storage', { key: COUNTERS_STORAGE_KEY, newValue: JSON.stringify(counters) }));
    window.dispatchEvent(new StorageEvent('storage', { key: INSTANCE_NAME_KEY, newValue: instanceName }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pengaturan</h1>
        <p className="text-muted-foreground">Sesuaikan tampilan display antrian, logo, dan loket Anda.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Branding Instansi</CardTitle>
          <CardDescription>Ubah nama instansi dan logo yang ditampilkan di seluruh aplikasi.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid gap-4">
            <Label htmlFor="instance-name">Nama Instansi</Label>
            <Input 
                id="instance-name"
                value={instanceName}
                onChange={(e) => setInstanceName(e.target.value)}
                placeholder="Masukkan nama instansi Anda"
            />
          </div>

          <div className="grid gap-4">
            <Label htmlFor="corporate-logo-input">Logo Utama</Label>
            <Input id="corporate-logo-input" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setCorporateLogoPreview, setCorporateLogo)} />
            {corporateLogoPreview && (
              <div className="mt-4 p-4 border rounded-md bg-muted/50 w-fit">
                <p className="text-sm font-medium mb-2">Preview:</p>
                <Image src={corporateLogoPreview} alt="Corporate Logo Preview" width={150} height={40} className="object-contain" />
              </div>
            )}
          </div>

          <div className="grid gap-4">
            <Label htmlFor="sponsor-logo-input">Logo Tambahan/Sponsor</Label>
            <Input id="sponsor-logo-input" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSponsorLogoPreview, setSponsorLogo)} />
            {sponsorLogoPreview && (
              <div className="mt-4 p-4 border rounded-md bg-muted/50 w-fit">
                <p className="text-sm font-medium mb-2">Preview:</p>
                <Image src={sponsorLogoPreview} alt="Sponsor Logo Preview" width={150} height={50} className="object-contain" />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Kelola Loket</CardTitle>
          <CardDescription>Tambah atau hapus loket pelayanan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label>Daftar Loket Saat Ini</Label>
                <div className="space-y-2 rounded-md border p-2">
                    {counters.map(counter => (
                        <div key={counter.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                           <p>{counter.name}</p>
                           <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleRemoveCounter(counter.id)}>
                                <Trash2 className="h-4 w-4"/>
                           </Button>
                        </div>
                    ))}
                    {counters.length === 0 && <p className="text-sm text-muted-foreground text-center p-4">Belum ada loket.</p>}
                </div>
            </div>

            <div className="flex gap-2">
                <Input 
                    placeholder="Nama Loket Baru (e.g., Loket 5)"
                    value={newCounterName}
                    onChange={(e) => setNewCounterName(e.target.value)}
                />
                <Button onClick={handleAddCounter}>
                    <PlusCircle className="h-4 w-4 mr-2"/>
                    Tambah
                </Button>
            </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} size="lg">Simpan Semua Perubahan</Button>
    </div>
  );
}
