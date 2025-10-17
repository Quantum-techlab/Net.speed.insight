'use client';
import { useState, useCallback, useRef, useEffect } from 'react';
import type { TestResults, NetworkInfo, SpeedTestProgress } from '@/lib/types';
import { saveTestResult } from '@/lib/history';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing';

export const useSpeedTest = (networkInfo: NetworkInfo | null) => {
  const [testState, setTestState] = useState<TestState>('idle');
  const [testStep, setTestStep] = useState<TestStep | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [finalResults, setFinalResults] = useState<TestResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const eventSourceRef = useRef<EventSource | null>(null);

  const startTest = useCallback(async () => {
    if (!networkInfo) {
      setError('Network information is not available. Please try again later.');
      setTestState('error');
      return;
    }

    setTestState('testing');
    setTestStep('connecting');
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setFinalResults(null);
    setError(null);

    const eventSource = new EventSource('/api/speed-test');
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setTestStep('connecting');
    };

    eventSource.onmessage = (event) => {
      const data: SpeedTestProgress | { error: string } | { results: TestResults } = JSON.parse(event.data);

      if ('error' in data) {
        setError(data.error);
        setTestState('error');
        eventSource.close();
        return;
      }
      
      if ('results' in data) {
        setTestStep('finishing');
        const finalData = data.results;
        const results: TestResults = {
          ...finalData,
          networkInfo,
        };
        setFinalResults(results);
        saveTestResult(results);
        setTestState('finished');
        eventSource.close();
        return;
      }

      const progress = data as SpeedTestProgress;
      if (progress.type === 'download') {
        setTestStep('download');
        setDownloadSpeed(progress.speed);
      } else if (progress.type === 'upload') {
        setTestStep('upload');
        setUploadSpeed(progress.speed);
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource failed:', err);
      setError('An error occurred during the speed test.');
      setTestState('error');
      eventSource.close();
    };

  }, [networkInfo]);

  const resetTest = () => {
    if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
    }
    setTestState('idle');
    setTestStep(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setFinalResults(null);
    setError(null);
  };
  
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return {
    testState,
    testStep,
    downloadSpeed,
    uploadSpeed,
    finalResults,
    error,
    startTest,
    resetTest,
  };
};
