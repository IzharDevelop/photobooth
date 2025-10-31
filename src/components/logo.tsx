import { Flower2 } from 'lucide-react';

export function Logo({ subtitle }: { subtitle?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <Flower2 className="size-16 text-primary drop-shadow-lg" />
      <div className="flex flex-col">
        <h1 className="font-headline text-5xl font-bold text-foreground tracking-tight">
          Zharva Studio
        </h1>
        <p className="max-w-md text-muted-foreground mt-2">
          Create cute and funny moments with our floral-themed photo booth!
        </p>
        {subtitle && (
            <p className="max-w-md text-xs text-muted-foreground/80 mt-4 italic">
                {subtitle}
            </p>
        )}
      </div>
    </div>
  );
}
