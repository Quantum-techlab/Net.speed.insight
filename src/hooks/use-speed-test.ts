'use client';
import { useState, useCallback, useRef } from 'react';
import type { TestResults, NetworkInfo } from '@/lib/types';
import { saveTestResult } from '@/lib/history';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing' | 'latency';

const DOWNLOAD_URL = 'https://picsum.photos/seed/1/1920/1080';
const UPLOAD_URL = '/api/null-upload';
const UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function measureLatency(url: string, signal: AbortSignal): Promise<number> {
    const startTime = Date.now();
    try {
        await fetch(url, { method: 'HEAD', cache: 'no-store', signal });
        return Date.now() - startTime;
    } catch (e) {
        return Date.now() - startTime;
    }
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

  const measureSpeed = useCallback(async (url: string, size: number, onProgress: (speed: number) => void) => {
    let receivedLength = 0;
    const startTime = Date.now();

    const response = await fetch(url, { cache: 'no-store', signal: testAbortController.current?.signal });
    const reader = response.body!.getReader();
    
    while(true) {
        const { done, value } = await reader.read();
        if (done) break;

        receivedLength += value.length;
        const duration = (Date.now() - startTime) / 1000;
        if (duration > 0) {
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
    
    const xhr = new XMLHttpRequest();
    
    return new Promise<number>((resolve, reject) => {
        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const duration = (Date.now() - startTime) / 1000;
                if (duration > 0) {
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
        
        if(testAbortController.current) {
          testAbortController.current.signal.onabort = () => xhr.abort();
        }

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

    setTestState('testing');
    setError(null);
    setFinalResults(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setLatency(0);
    setJitter(0);

    try {
      setTestStep('connecting');
      setTestStep('latency');
      const measuredLatency = await measureLatency(DOWNLOAD_URL, testAbortController.current.signal);
      setLatency(measuredLatency);
      
      await delay(500);

      setTestStep('download');
      const finalDownload = await measureSpeed(DOWNLOAD_URL, 0, setDownloadSpeed);
      setDownloadSpeed(finalDownload);

      await delay(500);

      setTestStep('upload');
      const finalUpload = await measureUploadSpeed(UPLOAD_URL, UPLOAD_SIZE_BYTES, setUploadSpeed);
      setUploadSpeed(finalUpload);

      await delay(500);

      setTestStep('finishing');
      
      const results: TestResults = {
          id: `test-${Date.now()}`,
          timestamp: Date.now(),
          downloadSpeed: parseFloat(finalDownload.toFixed(2)),
          uploadSpeed: parseFloat(finalUpload.toFixed(2)),
          latency: measuredLatency,
          jitter: 0, // Jitter calculation is complex, leaving at 0 for now.
          networkInfo: networkInfo,
      };

      setFinalResults(results);
      saveTestResult(results);
      setTestState('finished');

    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Speed test failed:', err);
        setError(err.message || 'The speed test was interrupted.');
        setTestState('error');
      }
    } finally {
      testAbortController.current = null;
    }
  }, [networkInfo, measureSpeed, measureUploadSpeed]);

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
