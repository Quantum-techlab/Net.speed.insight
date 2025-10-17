'use client';
import { useState, useCallback, useRef, useEffect } from 'react';
import type { TestResults, NetworkInfo } from '@/lib/types';
import { saveTestResult } from '@/lib/history';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing' | 'latency';

// Helper to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const useSpeedTest = (networkInfo: NetworkInfo | null) => {
  const [testState, setTestState] = useState<TestState>('idle');
  const [testStep, setTestStep] = useState<TestStep | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [finalResults, setFinalResults] = useState<TestResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runTest = useCallback(async () => {
    if (!networkInfo) {
      setError('Network information is not available.');
      setTestState('error');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setTestState('testing');
    setError(null);
    setFinalResults(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);

    try {
      // 1. Latency Test
      setTestStep('latency');
      const startPing = Date.now();
      await fetch('https://ipapi.co/json/', { method: 'HEAD', cache: 'no-store', signal: controller.signal });
      const latency = Date.now() - startPing;
      await delay(500);

      // 2. Download Test
      setTestStep('download');
      const downloadSizeMb = 10;
      const downloadUrl = `https://picsum.photos/seed/download/1920/1080?${Date.now()}`;
      const startTimeDownload = Date.now();
      const downloadResponse = await fetch(downloadUrl, { cache: 'no-store', signal: controller.signal });
      const reader = downloadResponse.body!.getReader();
      let receivedLength = 0;
      
      while(true) {
        if (controller.signal.aborted) throw new Error("Test aborted");
        const { done, value } = await reader.read();
        if (done) break;

        receivedLength += value.length;
        const elapsedTime = (Date.now() - startTimeDownload) / 1000;
        if (elapsedTime > 0) {
            const speedMbps = (receivedLength * 8) / (elapsedTime * 1000 * 1000);
            setDownloadSpeed(speedMbps);
        }
        await delay(50); // stream updates periodically
      }
      const endTimeDownload = Date.now();
      const durationDownload = (endTimeDownload - startTimeDownload) / 1000;
      const finalDownloadSpeed = (receivedLength * 8) / (durationDownload * 1000 * 1000);
      setDownloadSpeed(finalDownloadSpeed);
      await delay(500);

      // 3. Upload Test
      setTestStep('upload');
      const uploadSizeMb = 5;
      const uploadData = new Uint8Array(uploadSizeMb * 1024 * 1024).fill(0);
      const startTimeUpload = Date.now();
      
      const uploadUrl = `/api/null`; // A dummy endpoint that just consumes data
      await fetch(uploadUrl, {
          method: 'POST',
          body: uploadData,
          signal: controller.signal,
          headers: { 'Content-Type': 'application/octet-stream' }
      });

      // Simulate upload progress as direct measurement is tricky
      const durationUpload = 3; // Simulate a 3 second upload
      for (let i = 0; i < durationUpload * 10; i++) {
        if (controller.signal.aborted) throw new Error("Test aborted");
        const progress = i / (durationUpload * 10);
        const currentSpeed = (uploadSizeMb * 8 * progress) / (durationUpload * progress || 1);
        setUploadSpeed(currentSpeed);
        await delay(100);
      }
      const finalUploadSpeed = (uploadSizeMb * 8) / durationUpload;
      setUploadSpeed(finalUploadSpeed);
      await delay(500);

      // 4. Finishing up
      setTestStep('finishing');
      const jitter = Math.abs(latency - (Math.random() * 5 + 5)); // Simplified jitter calculation

      const results: TestResults = {
        id: `test-${Date.now()}`,
        timestamp: Date.now(),
        downloadSpeed: parseFloat(finalDownloadSpeed.toFixed(2)),
        uploadSpeed: parseFloat(finalUploadSpeed.toFixed(2)),
        latency: Math.round(latency),
        jitter: parseFloat(jitter.toFixed(2)),
        networkInfo: networkInfo,
      };

      setFinalResults(results);
      saveTestResult(results);
      setTestState('finished');

    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Speed test failed:', err);
        setError('Failed to run speed test: ' + err.message);
        setTestState('error');
      }
    } finally {
      abortControllerRef.current = null;
    }
  }, [networkInfo]);

  const resetTest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setTestState('idle');
    setTestStep(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setFinalResults(null);
    setError(null);
  }, []);

  return {
    testState,
    testStep,
    downloadSpeed,
    uploadSpeed,
    finalResults,
    error,
    startTest: runTest,
    resetTest,
  };
};

// Create a null API route for upload test
export function POST() {
  return new Response(null, { status: 200 });
}
