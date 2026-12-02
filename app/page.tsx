import { Suspense } from 'react';
import Preloader from '@/components/Preloader';
import ScrollExperience from '@/components/ScrollExperience';

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Suspense
        fallback={
          <main className="min-h-dvh w-full bg-[#040d0e] flex items-center justify-center">
            <p className="font-[family-name:var(--font-medieval)] text-lg tracking-[0.22em] text-[#9ec2c0] uppercase">
              Alohomora...
            </p>
          </main>
        }
      >
        <ScrollExperience />
      </Suspense>
    </>
  );
}
