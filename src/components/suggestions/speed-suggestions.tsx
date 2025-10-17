'use client';
import {
  generateSpeedImprovementSuggestions,
  SpeedImprovementSuggestionsOutput,
} from '@/ai/flows/speed-improvement-suggestions';
import { Button } from '@/components/ui/button';
import type { TestResults } from '@/lib/types';
import { Lightbulb, Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { CardDescription, CardHeader, CardTitle } from '../ui/card';

type SpeedSuggestionsProps = {
  results: TestResults;
};

export default function SpeedSuggestions({ results }: SpeedSuggestionsProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<SpeedImprovementSuggestionsOutput | null>(null);

  const handleGetSuggestions = () => {
    startTransition(async () => {
      const input = {
        downloadSpeedMbps: results.downloadSpeed,
        uploadSpeedMbps: results.uploadSpeed,
        latencyMs: results.latency,
        jitterMs: results.jitter,
        connectionType: results.networkInfo.connectionType || 'unknown',
        location: `${results.networkInfo.city}, ${results.networkInfo.country}`,
        isp: results.networkInfo.isp,
      };
      const response = await generateSpeedImprovementSuggestions(input);
      setSuggestions(response);
    });
  };

  return (
    <Dialog>
      <div className="flex items-center justify-between p-6">
        <div>
          <CardTitle className="text-sm font-medium">AI Speed Tips</CardTitle>
          <CardDescription className="text-xs">
            Get personalized tips to improve your speed.
          </CardDescription>
        </div>
        <DialogTrigger asChild>
          <Button onClick={handleGetSuggestions}>
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="mr-2 h-4 w-4" />
            )}
            Get Tips
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Personalized Speed Suggestions</DialogTitle>
          <DialogDescription>
            Based on your test results, here are some tips to improve your
            internet performance.
          </DialogDescription>
        </DialogHeader>
        {suggestions && (
          <ul className="mt-4 list-disc space-y-2 pl-5">
            {suggestions.suggestions.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
