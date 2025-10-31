import { PhotoBooth } from '@/components/photo-booth';

export default function Home() {
  return (
    <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-background p-2 sm:p-4 md:p-6">
      <div className="w-full max-w-3xl">
        <PhotoBooth />
      </div>
    </main>
  );
}
