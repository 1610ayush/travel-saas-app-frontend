'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

const UnauthorizedPage = () => {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold">403</h1>
        <p className="mt-4 text-2xl font-semibold">Unauthorized</p>
        <p className="mt-2 text-muted-foreground">
          You don't have permission to access this page.
        </p>
        <Button className="mt-6" onClick={() => router.push('/sign-in')}>
          Go to Sign In
        </Button>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
