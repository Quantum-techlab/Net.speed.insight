'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '../ui/button';
import { History, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { clearTestHistory, getTestHistory } from '@/lib/history';
import type { TestResults } from '@/lib/types';
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import { analyzeTestHistory, AnalyzeTestHistoryOutput } from '@/ai/flows/analyze-test-history';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';

function HistoryAnalysis({ analysis }: { analysis: AnalyzeTestHistoryOutput }) {
    return (
        <Card className="mt-4 bg-secondary">
            <CardHeader>
                <CardTitle className="text-lg">AI Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                <div>
                    <h4 className="font-semibold">Summary</h4>
                    <p className="text-muted-foreground">{analysis.summary}</p>
                </div>
                <div>
                    <h4 className="font-semibold">Recurring Issues</h4>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        {analysis.recurringIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold">Patterns</h4>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        {analysis.patterns.map((pattern, i) => <li key={i}>{pattern}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold">Recommendations</h4>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                    </ul>
                </div>
            </CardContent>
        </Card>
    )
}

export default function TestHistorySheet() {
  const [history, setHistory] = useState<TestResults[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeTestHistoryOutput | null>(null);
  const [isAnalyzing, startTransition] = useTransition();

  useEffect(() => {
    if (isOpen) {
      setHistory(getTestHistory());
      setAnalysis(null);
    }
  }, [isOpen]);

  const handleClearHistory = () => {
    clearTestHistory();
    setHistory([]);
  };

  const handleAnalyzeHistory = () => {
    if (history.length === 0) return;
    startTransition(async () => {
        const input = history.map(h => ({
            timestamp: new Date(h.timestamp).toISOString(),
            downloadSpeed: h.downloadSpeed,
            uploadSpeed: h.uploadSpeed,
            latency: h.latency,
            jitter: h.jitter,
            ipAddress: h.networkInfo.ip,
            isp: h.networkInfo.isp,
            location: `${h.networkInfo.city}, ${h.networkInfo.country}`
        }))
        const result = await analyzeTestHistory(input);
        setAnalysis(result);
    })
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon">
          <History className="h-4 w-4" />
          <span className="sr-only">View Test History</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
      <ScrollArea className="h-full pr-6">
        <SheetHeader>
          <SheetTitle>Test History</SheetTitle>
          <SheetDescription>
            Here are your 10 most recent speed tests.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          {history.length === 0 ? (
            <p className="text-center text-muted-foreground">No history yet.</p>
          ) : (
            history.map((test) => (
              <div key={test.id} className="rounded-md border p-4 text-sm">
                <div className="flex justify-between font-medium">
                  <span>{format(new Date(test.timestamp), 'MMM d, yyyy p')}</span>
                  <span>{test.networkInfo.isp}</span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-muted-foreground">
                  <span>↓ {test.downloadSpeed} Mbps</span>
                  <span>↑ {test.uploadSpeed} Mbps</span>
                  <span>↔ {test.latency} ms</span>
                  <span>~ {test.jitter} ms</span>
                </div>
              </div>
            ))
          )}
        </div>
        {analysis && <HistoryAnalysis analysis={analysis} />}
        </Sheet>
        <SheetFooter className="mt-4 grid grid-cols-2 gap-2">
            <Button onClick={handleAnalyzeHistory} disabled={isAnalyzing || history.length === 0}>
                {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : "Analyze"}
            </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={history.length === 0}>
                <Trash2 className="mr-2 h-4 w-4" /> Clear
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your test history from this device.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearHistory}>
                  Clear History
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SheetFooter>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
