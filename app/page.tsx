import { Suspense } from 'react';
import { LoadingCrest } from '@/components/Preloader';
import ScrollExperience from '@/components/ScrollExperience';

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingCrest />}>
      <ScrollExperience />
    </Suspense>
  );
}
