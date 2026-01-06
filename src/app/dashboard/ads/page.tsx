
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, PlusCircle, Trash2 } from 'lucide-react';
import type { Ad } from '@/lib/types';

const ADS_STORAGE_KEY = 'carouselAds';

export default function AdsSettingsPage() {
  const { toast } = useToast();
  const [adImages, setAdImages] = useState<Ad[]>([]);

  useEffect(() => {
    const savedAdsRaw = localStorage.getItem(ADS_STORAGE_KEY);
    if (savedAdsRaw) {
      setAdImages(JSON.parse(savedAdsRaw));
    } else {
      const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
      setAdImages(defaultAds);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, adId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAdImages(prevAds =>
          prevAds.map(ad =>
            ad.id === adId ? { ...ad, imageUrl: base64String } : ad
          )
        );
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleAddNewAd = () => {
    const newAd: Ad = {
        id: `ad-${Date.now()}`,
        imageUrl: "https://picsum.photos/seed/new/1280/720",
        description: 'Iklan Baru',
        imageHint: 'advertisement banner'
    };
    setAdImages(prev => [...prev, newAd]);
  }

  const handleRemoveAd = (adId: string) => {
    setAdImages(prev => prev.filter(ad => ad.id !== adId));
  }

  const handleSave = () => {
    localStorage.setItem(ADS_STORAGE_KEY, JSON.stringify(adImages));
    toast({
      title: 'Pengaturan Disimpan!',
      description: 'Daftar iklan telah berhasil diperbarui.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pengaturan Iklan</h1>
        <p className="text-muted-foreground">Ganti gambar yang ditampilkan pada carousel iklan di halaman display.</p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Rekomendasi Gambar</AlertTitle>
        <AlertDescription>
          Untuk hasil terbaik, gunakan gambar dengan rasio aspek **16:9**. Contoh resolusi: 1920x1080 piksel atau 1280x720 piksel.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Kustomisasi Iklan</CardTitle>
          <CardDescription>Unggah gambar baru, tambah, atau hapus slot iklan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {adImages.map((ad, index) => (
            <div key={ad.id} className="grid gap-4 p-4 border rounded-lg relative">
               <div className="flex justify-between items-center">
                    <Label htmlFor={`ad-input-${ad.id}`} className="text-lg font-semibold">Slot Iklan {index + 1}</Label>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleRemoveAd(ad.id)}>
                        <Trash2 className="h-5 w-5" />
                    </Button>
               </div>
              
              <Input
                id={`ad-input-${ad.id}`}
                type="file"
                accept="image/*"
                onChange={e => handleFileChange(e, ad.id)}
              />
              {ad.imageUrl && (
                <div className="mt-2 p-4 border rounded-md bg-muted/50 w-fit">
                  <p className="text-sm font-medium mb-2">Preview:</p>
                  <Image
                    src={ad.imageUrl}
                    alt={`Preview Iklan ${index + 1}`}
                    width={320}
                    height={180}
                    className="object-contain aspect-video"
                  />
                </div>
              )}
            </div>
          ))}

          <Button onClick={handleAddNewAd} variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Tambah Slot Iklan Baru
          </Button>

          <Button onClick={handleSave}>Simpan Semua Perubahan</Button>
        </CardContent>
      </Card>
    </div>
  );
}
