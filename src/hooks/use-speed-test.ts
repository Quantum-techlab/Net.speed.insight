'use client';
import { useState, useCallback, useRef } from 'react';
import type { TestResults, NetworkInfo } from '@/lib/types';
import { saveTestResult } from '@/lib/history';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'latency' | 'jitter' | 'download' | 'upload' | 'finishing';

const DOWNLOAD_URL = 'https://picsum.photos/seed/speedtest/1920/1080';
const UPLOAD_URL = '/api/null-upload';
const UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const LATENCY_PING_URL = '/api/null-upload'; // Use a local endpoint for latency
const PINGS = 5; // Number of pings for latency/jitter measurement

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function measureLatencyAndJitter(url: string, pings: number, signal: AbortSignal, onProgress: (latency: number) => void): Promise<{ latency: number; jitter: number }> {
    const latencies: number[] = [];
    for (let i = 0; i < pings; i++) {
        if (signal.aborted) throw new Error('Test aborted');
        const startTime = Date.now();
        try {
            await fetch(url, { method: 'HEAD', cache: 'no-store', signal });
        } finally {
            const currentLatency = Date.now() - startTime;
            latencies.push(currentLatency);
            onProgress(currentLatency);
            await delay(100); // Wait a bit between pings
        }
    }

    const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    
    let jitter = 0;
    for (let i = 1; i < latencies.length; i++) {
        jitter += Math.abs(latencies[i] - latencies[i-1]);
    }
    const avgJitter = jitter / (latencies.length - 1);

    return { latency: Math.round(avgLatency), jitter: Math.round(avgJitter) };
}


export const useSpeedTest = (networkInfo: NetworkInfo | null) => {
  const [testState, setTestState] = useState<TestState>('idle');
  const [testStep, setTestStep] = useState<TestStep | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [latency, setLatency] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [finalResults, setFinalResults] = useState<TestResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const testAbortController = useRef<AbortController | null>(null);

  const measureDownloadSpeed = useCallback(async (url: string, onProgress: (speed: number) => void) => {
    let receivedLength = 0;
    const startTime = Date.now();
    const controller = testAbortController.current;
    if (!controller) return 0;

    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    const reader = response.body!.getReader();
    
    while(true) {
        if (controller.signal.aborted) {
            reader.cancel();
            throw new Error('Test aborted');
        }
        const { done, value } = await reader.read();
        if (done) break;

        receivedLength += value.length;
        const duration = (Date.now() - startTime) / 1000;
        if (duration > 0.2) { // Update speed every 200ms
            const speedMbps = (receivedLength * 8) / (duration * 1000 * 1000);
            onProgress(speedMbps);
        }
    }

    const finalDuration = (Date.now() - startTime) / 1000;
    return (receivedLength * 8) / (finalDuration * 1000 * 1000);
  }, []);

  const measureUploadSpeed = useCallback(async (url: string, size: number, onProgress: (speed: number) => void) => {
    const data = new Blob([new Uint8Array(size)], { type: 'application/octet-stream' });
    const startTime = Date.now();
    const controller = testAbortController.current;
    if (!controller) return 0;
    
    const xhr = new XMLHttpRequest();
    
    return new Promise<number>((resolve, reject) => {
        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const duration = (Date.now() - startTime) / 1000;
                if (duration > 0.2) {
                    const speedMbps = (event.loaded * 8) / (duration * 1000 * 1000);
                    onProgress(speedMbps);
                }
            }
        };

        xhr.onload = () => {
            const duration = (Date.now() - startTime) / 1000;
            const finalSpeed = (size * 8) / (duration * 1000 * 1000);
            resolve(finalSpeed);
        };

        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.onabort = () => reject(new Error("Test aborted"));
        
        controller.signal.onabort = () => xhr.abort();

        xhr.open('POST', url, true);
        xhr.send(data);
    });
  }, []);

  const runTest = useCallback(async () => {
    if (!networkInfo) {
      setError('Network information is not available.');
      setTestState('error');
      return;
    }

    testAbortController.current = new AbortController();
    const { signal } = testAbortController.current;

    setTestState('testing');
    setError(null);
    setFinalResults(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setLatency(0);
    setJitter(0);

    try {
      setTestStep('connecting');
      await delay(200);
      if (signal.aborted) return;

      setTestStep('latency');
      const { latency: finalLatency, jitter: finalJitter } = await measureLatencyAndJitter(LATENCY_PING_URL, PINGS, signal, setLatency);
      setLatency(finalLatency);
      setJitter(finalJitter);
      if (signal.aborted) return;

      setTestStep('download');
      const finalDownload = await measureDownloadSpeed(DOWNLOAD_URL, setDownloadSpeed);
      setDownloadSpeed(finalDownload);
      if (signal.aborted) return;
      
      await delay(200);
      if (signal.aborted) return;

      setTestStep('upload');
      const finalUpload = await measureUploadSpeed(UPLOAD_URL, UPLOAD_SIZE_BYTES, setUploadSpeed);
      setUploadSpeed(finalUpload);

      await delay(200);
      if (signal.aborted) return;

      setTestStep('finishing');
      
      const results: TestResults = {
          id: `test-${Date.now()}`,
          timestamp: Date.now(),
          downloadSpeed: parseFloat(finalDownload.toFixed(2)),
          uploadSpeed: parseFloat(finalUpload.toFixed(2)),
          latency: finalLatency,
          jitter: finalJitter,
          networkInfo: networkInfo,
      };

      setFinalResults(results);
      saveTestResult(results);
      setTestState('finished');

    } catch (err: any) {
      if (err.name !== 'AbortError' && err.message !== 'Test aborted') {
        console.error('Speed test failed:', err);
        setError(err.message || 'The speed test was interrupted.');
        setTestState('error');
      }
    } finally {
      if (testAbortController.current && !testAbortController.current.signal.aborted) {
          testAbortController.current = null;
      }
    }
  }, [networkInfo, measureDownloadSpeed, measureUploadSpeed]);

  const resetTest = useCallback(() => {
    if (testAbortController.current) {
      testAbortController.current.abort();
      testAbortController.current = null;
    }
    setTestState('idle');
    setTestStep(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setLatency(0);
    setJitter(0);
    setFinalResults(null);
    setError(null);
  }, []);

  return {
    testState,
    testStep,
    downloadSpeed,
    uploadSpeed,
    latency,
    jitter,
    finalResults,
    error,
    startTest: runTest,
    resetTest,
  };
};
