
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages, ImagePlaceholder } from '@/lib/placeholder-images';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export default function AdsSettingsPage() {
  const { toast } = useToast();
  const [adImages, setAdImages] = useState<(ImagePlaceholder & { localUrl?: string })[]>([]);

  useEffect(() => {
    const defaultAds = PlaceHolderImages.filter(p => p.id.startsWith('ad-'));
    const loadedAds = defaultAds.map(ad => {
      const savedImage = localStorage.getItem(ad.id);
      return { ...ad, localUrl: savedImage || ad.imageUrl };
    });
    setAdImages(loadedAds);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, adId: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAdImages(prevAds =>
          prevAds.map(ad =>
            ad.id === adId ? { ...ad, localUrl: base64String } : ad
          )
        );
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    adImages.forEach(ad => {
        if(ad.localUrl && ad.localUrl !== ad.imageUrl) {
            localStorage.setItem(ad.id, ad.localUrl);
        }
    });
    toast({
      title: 'Pengaturan Disimpan!',
      description: 'Gambar iklan telah berhasil diperbarui.',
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
          <CardDescription>Unggah gambar baru untuk setiap slot iklan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {adImages.map((ad, index) => (
            <div key={ad.id} className="grid gap-4">
              <Label htmlFor={`ad-input-${ad.id}`}>Slot Iklan {index + 1}</Label>
              <Input
                id={`ad-input-${ad.id}`}
                type="file"
                accept="image/*"
                onChange={e => handleFileChange(e, ad.id)}
              />
              {ad.localUrl && (
                <div className="mt-4 p-4 border rounded-md bg-muted/50 w-fit">
                  <p className="text-sm font-medium mb-2">Preview:</p>
                  <Image
                    src={ad.localUrl}
                    alt={`Preview Iklan ${index + 1}`}
                    width={320}
                    height={180}
                    className="object-contain aspect-video"
                  />
                </div>
              )}
            </div>
          ))}
          <Button onClick={handleSave}>Simpan Semua Perubahan</Button>
        </CardContent>
      </Card>
    </div>
  );
}
