import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuthMongoDB';

export default function LoadingScreen({ message = 'Connecting...' }: { message?: string }) {
  const { refreshProfile } = useAuth();

  const handleRetry = async () => {
    try {
      await refreshProfile();
    } catch (err) {
      console.error('Retry failed', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <div className="text-center space-y-4">
          <div className="text-lg font-medium">{message}</div>
          <div className="text-sm text-muted-foreground">If this takes too long, try retrying.</div>
          <div className="pt-2">
            <Button onClick={handleRetry} className="bg-gradient-primary">Retry</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
