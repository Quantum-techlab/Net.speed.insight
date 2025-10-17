'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ArrowDown,
  ArrowUp,
  Globe,
  Loader2,
  Server,
  Signal,
  Wifi,
  Gauge,
  Waves
} from 'lucide-react';
import type { useSpeedTest } from '@/hooks/use-speed-test';
import type { NetworkInfo } from '@/lib/types';
import SpeedGauge from './speed-gauge';
import ResultsDashboard from './results-dashboard';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

type SpeedTestViewProps = ReturnType<typeof useSpeedTest> & {
  networkInfo: NetworkInfo | null;
};

export default function SpeedTestView({
  testState,
  testStep,
  downloadSpeed,
  uploadSpeed,
  latency,
  jitter,
  finalResults,
  error,
  startTest,
  resetTest,
  networkInfo,
}: SpeedTestViewProps) {
  const renderContent = () => {
    switch (testState) {
      case 'idle':
        return (
          <div className="flex flex-col items-center gap-6 text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Check Your Internet Speed
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Get a real-time analysis of your network performance including download, upload, latency, and jitter.
            </p>
            <Button size="lg" className="rounded-full px-16 py-8 text-xl shadow-lg" onClick={startTest}>
              Start Test
            </Button>
          </div>
        );
      case 'testing':
        return (
          <div className="flex w-full max-w-4xl flex-col items-center gap-8">
            <div className="relative">
              <SpeedGauge
                speed={testStep === 'download' ? downloadSpeed : uploadSpeed}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-6xl font-bold">
                  {(testStep === 'download' ? downloadSpeed : uploadSpeed).toFixed(2)}
                </div>
                <div className="text-lg text-muted-foreground">Mbps</div>
                <div className="mt-4 flex items-center gap-2 text-xl font-medium text-foreground">
                  {testStep === 'connecting' && <Loader2 className="animate-spin" />}
                  {testStep === 'latency' && <Loader2 className="animate-spin" />}
                  {testStep === 'download' && <ArrowDown />}
                  {testStep === 'upload' && <ArrowUp />}
                  {testStep === 'finishing' && <Loader2 className="animate-spin" />}
                  <span className="capitalize">{testStep}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-around w-full max-w-sm text-center">
                <div>
                    <div className='flex items-center justify-center gap-2'>
                        <Gauge size={16} className="text-muted-foreground" />
                        <span className="text-2xl font-bold">{latency}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">ms</span>
                </div>
                <div>
                    <div className='flex items-center justify-center gap-2'>
                        <Waves size={16} className="text-muted-foreground" />
                        <span className="text-2xl font-bold">{jitter}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">ms</span>
                </div>
            </div>
          </div>
        );
      case 'finished':
        return finalResults ? (
          <ResultsDashboard results={finalResults} onRetest={resetTest} />
        ) : null;
      case 'error':
        return (
          <Alert variant="destructive" className="max-w-md shadow-lg">
            <AlertTitle className="font-bold">Test Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            <Button onClick={resetTest} className="mt-4">
              Try Again
            </Button>
          </Alert>
        );
    }
  };

  const defaultNetworkInfo: NetworkInfo = {
    ip: 'Loading...',
    isp: 'Loading...',
    city: 'Loading...',
    country: 'Loading...',
    connectionType: 'unknown',
  };

  const currentNetworkInfo = networkInfo || defaultNetworkInfo;


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-150px)] flex-col items-center justify-center p-4">
      {renderContent()}
      {testState !== 'finished' && (
         <Card className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-md shadow-lg rounded-xl border-border/60">
            <CardHeader className="p-4">
                 <CardTitle className="text-base font-semibold">Your Network</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 pt-0 text-sm">
                <div className="flex items-center gap-2 truncate"><Server size={16} className="text-muted-foreground" /> <span className="truncate" title={currentNetworkInfo.isp}>{currentNetworkInfo.isp}</span></div>
                <div className="flex items-center gap-2 truncate"><Signal size={16} className="text-muted-foreground" /> <span className="truncate" title={currentNetworkInfo.ip}>{currentNetworkInfo.ip}</span></div>
                <div className="flex items-center gap-2 truncate"><Globe size={16} className="text-muted-foreground" /> <span className="truncate" title={`${currentNetworkInfo.city}, ${currentNetworkInfo.country}`}>{currentNetworkInfo.city}, {currentNetworkInfo.country}</span></div>
                <div className="flex items-center gap-2 truncate"><Wifi size={16} className="text-muted-foreground" /> <span className="capitalize">{currentNetworkInfo.connectionType}</span></div>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
