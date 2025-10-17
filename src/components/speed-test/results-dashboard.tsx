'use client';
import type { TestResults } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowDown,
  ArrowUp,
  Gauge,
  Globe,
  RefreshCw,
  Server,
  Waves,
} from 'lucide-react';
import SpeedSuggestions from '../suggestions/speed-suggestions';

type ResultsDashboardProps = {
  results: TestResults;
  onRetest: () => void;
};

export default function ResultsDashboard({
  results,
  onRetest,
}: ResultsDashboardProps) {
  const {
    downloadSpeed,
    uploadSpeed,
    latency,
    jitter,
    networkInfo,
  } = results;

  return (
    <div className="container mx-auto max-w-5xl p-4 w-full">
      <div className="mb-8 text-center">
        <h2 className="text-4xl font-bold">Test Results</h2>
        <p className="text-muted-foreground mt-2">
          Here&apos;s a summary of your network performance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Download</CardTitle>
            <ArrowDown className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{downloadSpeed}</div>
            <p className="text-sm text-muted-foreground">Mbps</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Upload</CardTitle>
            <ArrowUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{uploadSpeed}</div>
            <p className="text-sm text-muted-foreground">Mbps</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Latency</CardTitle>
            <Gauge className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{latency}</div>
            <p className="text-sm text-muted-foreground">ms</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-medium">Jitter</CardTitle>
            <Waves className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{jitter}</div>
            <p className="text-sm text-muted-foreground">ms</p>
          </CardContent>
        </Card>
        
        <Card className="col-span-1 sm:col-span-2 lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-medium">Network Info</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 truncate">
              <Server className="h-4 w-4 text-muted-foreground" />
              <span className="truncate" title={networkInfo.isp}>{networkInfo.isp}</span>
            </div>
            <div className="flex items-center gap-2 truncate">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="truncate" title={networkInfo.ip}>{networkInfo.ip}</span>
            </div>
            <div className="col-span-1 sm:col-span-2 flex items-center gap-2 truncate">
               <p className="truncate" title={`${networkInfo.city}, ${networkInfo.country}`}>
                {networkInfo.city}, {networkInfo.country}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 sm:col-span-2 lg:col-span-2 shadow-sm">
            <SpeedSuggestions results={results} />
        </Card>
      </div>

      <div className="mt-10 text-center">
        <Button size="lg" onClick={onRetest} className="shadow-lg">
          <RefreshCw className="mr-2 h-4 w-4" />
          Test Again
        </Button>
      </div>
    </div>
  );
}
