'use client';
import { useEffect, useState } from 'react';
import type { NetworkInfo } from '@/lib/types';
import SpeedTestView from '@/components/speed-test/speed-test-view';
import { Loader2 } from 'lucide-react';
import { useSpeedTest } from '@/hooks/use-speed-test';

export default function Home() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [isInfoLoading, setIsInfoLoading] = useState(true);

  useEffect(() => {
    const fetchNetworkInfo = async () => {
      setIsInfoLoading(true);
      try {
        const res = await fetch('/api/network-info');
        if (!res.ok) throw new Error('Failed to fetch network info');
        const data = await res.json();
        
        const connection = (navigator as any).connection;
        const connectionType = connection ? connection.effectiveType : 'unknown';

        setNetworkInfo({
          ...data,
          connectionType: connectionType,
        });
      } catch (error) {
        console.error(error);
        // Set fallback info
        setNetworkInfo({
          ip: 'N/A',
          isp: 'N/A',
          city: 'N/A',
          country: 'N/A',
          connectionType: 'unknown',
        })
      } finally {
        setIsInfoLoading(false);
      }
    };

    fetchNetworkInfo();
  }, []);

  const speedTest = useSpeedTest(networkInfo);

  if (isInfoLoading) {
    return (
        <div className="flex h-[calc(100vh-100px)] items-center justify-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
    )
  }

  return (
    <SpeedTestView
      {...speedTest}
      networkInfo={networkInfo}
    />
  );
}
