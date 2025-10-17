'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ArrowDown,
  ArrowUp,
  Gauge,
  Loader2,
  RefreshCw,
  Server,
  Signal,
  Wifi,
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
          <div className="flex flex-col items-center gap-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Test Your Internet Speed
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Click the button below to start a quick and accurate speed test.
              Get insights into your download, upload, latency, and more.
            </p>
            <Button size="lg" className="rounded-full px-12 py-8 text-2xl" onClick={startTest}>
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
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-6xl font-bold">
                  {(testStep === 'download' ? downloadSpeed : uploadSpeed).toFixed(2)}
                </div>
                <div className="text-lg text-muted-foreground">Mbps</div>
                <div className="mt-4 flex items-center gap-2 text-xl font-medium">
                  {testStep === 'connecting' && <Loader2 className="animate-spin" />}
                  {testStep === 'download' && <ArrowDown />}
                  {testStep === 'upload' && <ArrowUp />}
                  {testStep === 'finishing' && <Loader2 className="animate-spin" />}
                  <span className="capitalize">{testStep}</span>
                </div>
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
          <Alert variant="destructive" className="max-w-md">
            <AlertTitle>Test Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            <Button onClick={resetTest} className="mt-4">
              Try Again
            </Button>
          </Alert>
        );
    }
  };

  const defaultNetworkInfo: NetworkInfo = {
    ip: 'N/A',
    isp: 'N/A',
    city: 'N/A',
    country: 'N/A',
    connectionType: 'unknown',
  };

  const currentNetworkInfo = networkInfo || defaultNetworkInfo;


  return (
    <div className="container mx-auto flex min-h-[calc(100vh-150px)] flex-col items-center justify-center p-4">
      {renderContent()}
      {testState !== 'finished' && (
         <Card className="fixed bottom-4 w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
            <CardHeader className="p-4">
                 <CardTitle className="text-base">Your Network</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 p-4 pt-0 text-sm">
                <div className="flex items-center gap-2"><Server className="text-muted-foreground" /> <span>{currentNetworkInfo.isp}</span></div>
                <div className="flex items-center gap-2"><Signal className="text-muted-foreground" /> <span>{currentNetworkInfo.ip}</span></div>
                <div className="flex items-center gap-2"><Gauge className="text-muted-foreground" /> <span>{currentNetworkInfo.city}, {currentNetworkInfo.country}</span></div>
                <div className="flex items-center gap-2"><Wifi className="text-muted-foreground" /> <span className="capitalize">{currentNetworkInfo.connectionType}</span></div>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
