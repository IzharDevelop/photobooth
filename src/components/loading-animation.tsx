'use client';

import { Flower2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingAnimation() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/80 backdrop-blur-sm gap-4">
        <div className="relative flex items-center justify-center">
            <Flower2 className="size-24 text-primary animate-spin-slow" />
            <Heart className="size-6 absolute text-rose-400 animate-ping" />
            <Heart className="size-4 absolute top-0 right-0 text-pink-300 animate-pulse delay-200" />
            <Heart className="size-4 absolute bottom-0 left-0 text-pink-300 animate-pulse delay-500" />
        </div>
        <p className="text-muted-foreground font-semibold animate-pulse">
            Starting camera...
        </p>
    </div>
  );
}
