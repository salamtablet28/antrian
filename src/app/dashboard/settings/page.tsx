
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const CORPORATE_LOGO_KEY = 'corporateLogo';
const SPONSOR_LOGO_KEY = 'sponsorLogo';

export default function SettingsPage() {
  const { toast } = useToast();
  const [corporateLogo, setCorporateLogo] = useState<string>('');
  const [sponsorLogo, setSponsorLogo] = useState<string>('');

  const [corporateLogoPreview, setCorporateLogoPreview] = useState<string>('');
  const [sponsorLogoPreview, setSponsorLogoPreview] = useState<string>('');

  useEffect(() => {
    const savedCorporateLogo = localStorage.getItem(CORPORATE_LOGO_KEY);
    const savedSponsorLogo = localStorage.getItem(SPONSOR_LOGO_KEY);

    const initialCorporate = savedCorporateLogo || PlaceHolderImages.find(p => p.id === 'corporate-logo')?.imageUrl || '';
    const initialSponsor = savedSponsorLogo || PlaceHolderImages.find(p => p.id === 'unmaha-logo')?.imageUrl || '';

    setCorporateLogo(initialCorporate);
    setCorporateLogoPreview(initialCorporate);
    setSponsorLogo(initialSponsor);
    setSponsorLogoPreview(initialSponsor);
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

  const handleSave = () => {
    localStorage.setItem(CORPORATE_LOGO_KEY, corporateLogo);
    localStorage.setItem(SPONSOR_LOGO_KEY, sponsorLogo);
    toast({
      title: 'Pengaturan Disimpan!',
      description: 'Logo telah berhasil diperbarui.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pengaturan</h1>
        <p className="text-muted-foreground">Sesuaikan tampilan display antrian Anda.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kustomisasi Logo</CardTitle>
          <CardDescription>Ubah logo perusahaan dan sponsor yang ditampilkan di layar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="grid gap-4">
            <Label htmlFor="corporate-logo-input">Logo Perusahaan</Label>
            <Input id="corporate-logo-input" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setCorporateLogoPreview, setCorporateLogo)} />
            {corporateLogoPreview && (
              <div className="mt-4 p-4 border rounded-md bg-muted/50 w-fit">
                <p className="text-sm font-medium mb-2">Preview:</p>
                <Image src={corporateLogoPreview} alt="Corporate Logo Preview" width={150} height={40} className="object-contain" />
              </div>
            )}
          </div>

          <div className="grid gap-4">
            <Label htmlFor="sponsor-logo-input">Logo Sponsor</Label>
            <Input id="sponsor-logo-input" type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSponsorLogoPreview, setSponsorLogo)} />
            {sponsorLogoPreview && (
              <div className="mt-4 p-4 border rounded-md bg-muted/50 w-fit">
                <p className="text-sm font-medium mb-2">Preview:</p>
                <Image src={sponsorLogoPreview} alt="Sponsor Logo Preview" width={150} height={50} className="object-contain" />
              </div>
            )}
          </div>
          
          <Button onClick={handleSave}>Simpan Perubahan</Button>
        </CardContent>
      </Card>
    </div>
  );
}
