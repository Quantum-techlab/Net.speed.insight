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
    const fetchNetworkInfo = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        if (!response.ok) {
          throw new Error('Failed to fetch network info');
        }
        const data = await response.json();
        const connection =
          (navigator as any).connection ||
          (navigator as any).mozConnection ||
          (navigator as any).webkitConnection;

        setNetworkInfo({
          ip: data.ip,
          isp: data.org,
          city: data.city,
          country: data.country_name,
          connectionType: connection ? connection.effectiveType : 'unknown',
        });
      } catch (error) {
        console.error(error);
        setNetworkInfo({
          ip: 'N/A',
          isp: 'N/A',
          city: 'N/A',
          country: 'N/A',
          connectionType: 'unknown',
        });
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
