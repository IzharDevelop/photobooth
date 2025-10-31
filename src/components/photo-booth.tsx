'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  Camera,
  Download,
  Loader2,
  Heart,
  RefreshCcw,
  CheckCircle,
  Trash2,
  X,
  Sun,
} from 'lucide-react';
import Image from 'next/image';
import { Logo } from './logo';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { LoadingAnimation } from './loading-animation';

type AppState = 'idle' | 'capturing' | 'reviewing';

interface CapturedImage {
  id: string;
  dataUrl: string;
}

// Helper to combine images into a photo strip/collage
async function createCollage(images: CapturedImage[]): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // --- Configuration ---
  const photoWidth = 640;
  const photoHeight = 480;
  const photosPerRow = 2;
  const gap = 20; // Gap between photos
  const padding = 40; // Padding around the entire collage
  const titleHeight = 100; // Space for the title
  const footerHeight = 60; // Space for the footer
  const backgroundColor = '#FFE4E1'; // Light pink background from theme
  const textColor = '#7F0055'; // Dark Rose from theme

  // --- Calculate dimensions ---
  const numRows = Math.ceil(images.length / photosPerRow);
  const totalPhotosHeight = numRows * photoHeight + (numRows - 1) * gap;

  canvas.width = photosPerRow * photoWidth + (photosPerRow - 1) * gap + padding * 2;
  canvas.height = totalPhotosHeight + padding * 2 + titleHeight + footerHeight;

  // --- Draw background ---
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // --- Draw Title ---
  ctx.font = 'bold 48px Poppins, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.fillText('Zharva Studio', canvas.width / 2, padding + 50);

  // --- Draw Photos ---
  const imagePromises = images.map(img => {
    return new Promise<HTMLImageElement>(resolve => {
      const image = document.createElement('img');
      image.src = img.dataUrl;
      image.onload = () => resolve(image);
    });
  });

  const loadedImages = await Promise.all(imagePromises);

  loadedImages.forEach((img, index) => {
    const row = Math.floor(index / photosPerRow);
    const col = index % photosPerRow;

    const x = padding + col * (photoWidth + gap);
    const y = padding + titleHeight + row * (photoHeight + gap);
    
    // Draw a white border behind the photo
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 5;
    ctx.fillRect(x - 5, y - 5, photoWidth + 10, photoHeight + 10);
    
    // Reset shadow for the image
    ctx.shadowColor = 'transparent';

    ctx.drawImage(img, x, y, photoWidth, photoHeight);
  });
  
  // --- Draw Footer ---
  ctx.font = '24px Poppins, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.fillText('A lovely collection of moments!', canvas.width / 2, canvas.height - padding/2 - 10);


  return canvas.toDataURL('image/jpeg', 0.9);
}


export function PhotoBooth() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [capturedImages, setCapturedImages] = useState<CapturedImage[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [brightness, setBrightness] = useState(100);

  const videoRef = useRef<HTMLVideoElement>(null);
  
  const { toast } = useToast();

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: false,
      });
      setStream(s);
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: 'Camera Error',
        description: 'Could not access the camera. Please check permissions.',
        variant: 'destructive',
      });
      setAppState('idle');
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
    setStream(null);
  };

  useEffect(() => {
    if (appState === 'capturing') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState]);

  const handleCapture = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = video.videoWidth;
      tempCanvas.height = video.videoHeight;
      const context = tempCanvas.getContext('2d');
      if (context) {
        context.filter = `brightness(${brightness}%)`;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const data = tempCanvas.toDataURL('image/jpeg');
        const newImage: CapturedImage = { id: Date.now().toString(), dataUrl: data };
        setCapturedImages(prev => [...prev, newImage]);
        toast({ title: 'Photo captured!', description: 'Keep going or click "Finish" when you\'re done.'});
      }
    }
  };

  const handleDeleteImage = (id: string) => {
    setCapturedImages(prev => prev.filter(img => img.id !== id));
    toast({ title: 'Photo deleted.'});
  }

  const handleFinish = () => {
    if (capturedImages.length > 0) {
      setAppState('reviewing');
    } else {
      toast({ title: 'No photos captured', description: 'Take at least one photo to continue.', variant: 'destructive'});
    }
  }
  
  const handleDownloadAll = async () => {
    if (capturedImages.length === 0) {
      toast({ title: 'No images to download.' });
      return;
    }
    setIsProcessing(true);
    toast({ title: 'Processing...', description: 'Creating your photo collage.' });
    try {
      const collageDataUrl = await createCollage(capturedImages);
      const link = document.createElement('a');
      link.href = collageDataUrl;
      link.download = 'zharva-studio-collage.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Success!', description: 'Your photo collage has been downloaded.' });
    } catch (error) {
      console.error('Error creating collage:', error);
      toast({ title: 'Error', description: 'Could not create your collage.', variant: 'destructive' });
    } finally {
        setIsProcessing(false);
    }
  };
  
  const handleSendToHusband = async () => {
    if (capturedImages.length === 0) {
      toast({ title: 'No images to send.' });
      return;
    }
    
    await handleDownloadAll();

    const phoneNumber = '6285852536578';
    const message = "hai sayang aku baru saja foto dengan photoboot buatanmu nih, ini fotonya aku akan kirim segera kekamu ya sayang";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
  };


  const renderIdle = () => (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 md:p-16 gap-6 animate-fade-in-up">
        <Logo subtitle="This photo booth was made by Izhar and Vana, a halal couple-to-be" />
        <Button size="lg" className="rounded-full text-lg px-8 py-6 mt-4" onClick={() => setAppState('capturing')}>
            <Camera className="mr-2" /> Start Booth
        </Button>
    </div>
  );

  const renderCapturing = () => (
    <div data-testid="capturing-view" className="animate-fade-in">
      <CardHeader className="text-center">
        <h2 className="text-2xl font-semibold">Ready, Set, Pose!</h2>
        <p className="text-muted-foreground">Look at the camera and smile</p>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-secondary shadow-inner">
          <video ref={videoRef} autoPlay playsInline className="h-full w-full object-cover transition-all" style={{ filter: `brightness(${brightness}%)` }} />
          {!stream && <LoadingAnimation />}
        </div>
        <div className="mt-4 px-2">
            <Label htmlFor="brightness-slider" className="flex items-center justify-center text-muted-foreground mb-2">
                <Sun className="mr-2 size-4" /> Brightness
            </Label>
            <Slider
                id="brightness-slider"
                min={50}
                max={150}
                step={1}
                value={[brightness]}
                onValueChange={(value) => setBrightness(value[0])}
                className="w-full"
            />
        </div>
        {capturedImages.length > 0 && (
            <div className="mt-4">
                <h3 className="font-semibold text-center text-muted-foreground">Captured ({capturedImages.length})</h3>
                <div className="flex gap-2 p-2 justify-center overflow-x-auto">
                    {capturedImages.map(img => (
                        <div key={img.id} className="relative shrink-0 animate-pop-in">
                            <Image src={img.dataUrl} alt="Captured photo" width={80} height={45} className="rounded-md object-cover aspect-video" />
                            <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={() => handleDeleteImage(img.id)}>
                                <Trash2 className="size-3" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <div className="flex items-center gap-4">
            <Button size="lg" className="w-20 h-20 rounded-full" onClick={handleCapture} disabled={!stream}>
              <Camera size={32} />
              <span className="sr-only">Capture photo</span>
            </Button>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => setAppState('idle')}>
              <X className="mr-2 size-4" /> Cancel
            </Button>
            <Button onClick={handleFinish} disabled={capturedImages.length === 0}>
                <CheckCircle className="mr-2 size-4" /> Finish
            </Button>
        </div>
      </CardFooter>
    </div>
  );

  const renderReviewing = () => (
    <div data-testid="reviewing-view" className="animate-fade-in">
        <CardHeader>
            <h2 className="text-2xl font-semibold text-center">Your Photoshoot</h2>
            <p className="text-muted-foreground text-center">A beautiful collection of your moments.</p>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
                {capturedImages.map((img, index) => {
                    return (
                        <div key={img.id} style={{ animationDelay: `${index * 100}ms` }} className="relative group overflow-hidden rounded-lg shadow-md aspect-video animate-fade-in-up">
                             <Image 
                                src={img.dataUrl} 
                                alt={`Captured photo ${index + 1}`} 
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <Button variant="destructive" size="icon" className="rounded-full h-8 w-8" onClick={() => handleDeleteImage(img.id)}>
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>

            {capturedImages.length === 0 && (
                 <div className="text-center py-10 animate-fade-in">
                    <p className="text-muted-foreground">All photos have been deleted.</p>
                    <Button onClick={() => setAppState('capturing')} className="mt-4">
                        <Camera className="mr-2" /> Take more photos
                    </Button>
                </div>
            )}
        </CardContent>
        <CardFooter className="flex-col sm:flex-row justify-center gap-2">
            <Button variant="outline" onClick={() => setAppState('capturing')} disabled={isProcessing}>
                <Camera className="mr-2" /> Take More
            </Button>
            <Button variant="outline" onClick={() => setAppState('idle')} disabled={isProcessing}>
                <RefreshCcw className="mr-2" /> Start Over
            </Button>
            <Button onClick={handleDownloadAll} disabled={capturedImages.length === 0 || isProcessing}>
                {isProcessing ? <Loader2 className="mr-2 animate-spin" /> : <Download className="mr-2" />}
                Download All
            </Button>
             <Button onClick={handleSendToHusband} disabled={capturedImages.length === 0 || isProcessing} className="bg-green-500 hover:bg-green-600 text-white">
                {isProcessing ? <Loader2 className="mr-2 animate-spin" /> : <Heart className="mr-2" />}
                Send to Suami
            </Button>
        </CardFooter>
    </div>
  );

  return (
    <Card className="w-full transition-all duration-500 ease-in-out">
      {appState === 'idle' && renderIdle()}
      {appState === 'capturing' && renderCapturing()}
      {appState === 'reviewing' && renderReviewing()}
    </Card>
  );
}
