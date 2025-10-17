'use client';
import { useEffect, useState } from 'react';
import type { NetworkInfo } from '@/lib/types';
import SpeedTestView from '@/components/speed-test/speed-test-view';
import { Loader2 } from 'lucide-react';
import { useSpeedTest } from '@/hooks/use-speed-test';

export default function Home() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);

  useEffect(() => {
    // Since we cannot reliably get geo-IP info, we'll use placeholders.
    const connection = (navigator as any).connection;
    const connectionType = connection ? connection.effectiveType : 'unknown';

    setNetworkInfo({
      ip: 'N/A',
      isp: 'Your ISP',
      city: 'Unknown Location',
      country: '',
      connectionType: connectionType,
    });
  }, []);

  const speedTest = useSpeedTest(networkInfo);

  if (!networkInfo) {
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
