'use client';
import { useEffect, useState } from 'react';
import type { NetworkInfo } from '@/lib/types';
import { useSpeedTest } from '@/hooks/use-speed-test';
import SpeedTestView from '@/components/speed-test/speed-test-view';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [isInfoLoading, setIsInfoLoading] = useState(true);

  useEffect(() => {
    const staticNetworkInfo: NetworkInfo = {
      ip: '102.88.52.176',
      isp: 'MTN NIGERIA Communication limited',
      city: 'Lagos',
      country: 'Nigeria',
      connectionType: '4g',
    };
    setNetworkInfo(staticNetworkInfo);
    setIsInfoLoading(false);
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
