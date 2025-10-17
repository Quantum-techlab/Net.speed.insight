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
    <div className="container mx-auto max-w-4xl p-4">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold">Test Results</h2>
        <p className="text-muted-foreground">
          Here&apos;s a summary of your network performance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Download</CardTitle>
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{downloadSpeed}</div>
            <p className="text-xs text-muted-foreground">Mbps</p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upload</CardTitle>
            <ArrowUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{uploadSpeed}</div>
            <p className="text-xs text-muted-foreground">Mbps</p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4 sm:col-span-2 lg:col-span-1 lg:grid-cols-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Latency</CardTitle>
              <Gauge className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{latency}</div>
              <p className="text-xs text-muted-foreground">ms</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Jitter</CardTitle>
              <Waves className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jitter}</div>
              <p className="text-xs text-muted-foreground">ms</p>
            </CardContent>
          </Card>
        </div>
        
        <Card className="col-span-1 sm:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Network Info</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-muted-foreground" />
              <span>{networkInfo.isp}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span>{networkInfo.ip}</span>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <p>
                {networkInfo.city}, {networkInfo.country}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 sm:col-span-2">
            <SpeedSuggestions results={results} />
        </Card>
      </div>

      <div className="mt-8 text-center">
        <Button size="lg" onClick={onRetest}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Test Again
        </Button>
      </div>
    </div>
  );
}
