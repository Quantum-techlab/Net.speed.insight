'use client';
import { useState, useCallback, useRef } from 'react';
import type { TestResults, NetworkInfo } from '@/lib/types';
import { saveTestResult } from '@/lib/history';
import { NextResponse } from 'next/server';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing' | 'latency';

// Helper to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const DOWNLOAD_URL = 'https://picsum.photos/seed/1/1920/1080'; // Approx 1MB image for testing
const UPLOAD_URL = '/api/null-upload'; // A null endpoint for uploads
const PING_URL = '/api/null-upload'; // Use the same endpoint for latency check

async function measureLatency(setter: (value: number) => void, jitterSetter: (value: number) => void): Promise<number> {
    const latencies: number[] = [];
    for (let i = 0; i < 5; i++) {
        const startTime = Date.now();
        await fetch(PING_URL, { method: 'HEAD', cache: 'no-store' });
        const endTime = Date.now();
        const latency = endTime - startTime;
        latencies.push(latency);
        setter(latency);
        await delay(100);
    }
    const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    
    let jitter = 0;
    for (let i = 1; i < latencies.length; i++) {
        jitter += Math.abs(latencies[i] - latencies[i-1]);
    }
    jitter = jitter / (latencies.length - 1);

    jitterSetter(Math.round(jitter));
    return Math.round(avgLatency);
}

async function measureSpeed(
    url: string, 
    sizeInBytes: number, 
    setter: (speed: number) => void,
    testController: AbortController
): Promise<number> {
    const startTime = Date.now();
    
    const response = await fetch(url, { cache: 'no-store', signal: testController.signal });
    const reader = response.body!.getReader();
    let receivedLength = 0;

    const stream = new ReadableStream({
        start(controller) {
            function push() {
                reader.read().then(({ done, value }) => {
                    if (done) {
                        controller.close();
                        return;
                    }
                    if(testController.signal.aborted) {
                        controller.error('Test aborted');
                        return;
                    }
                    receivedLength += value.length;
                    const durationInSeconds = (Date.now() - startTime) / 1000;
                    if (durationInSeconds > 0) {
                        const speedMbps = (receivedLength * 8) / (durationInSeconds * 1000 * 1000);
                        setter(speedMbps);
                    }
                    push();
                });
            }
            push();
        },
    });

    await new Response(stream).arrayBuffer(); // Consume the stream

    const durationInSeconds = (Date.now() - startTime) / 1000;
    const speedMbps = (sizeInBytes * 8) / (durationInSeconds * 1000 * 1000);
    setter(speedMbps);
    return speedMbps;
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
        setTestStep('latency');
        const finalLatency = await measureLatency(setLatency, setJitter);
        setLatency(finalLatency);
        
        await delay(500);

        setTestStep('download');
        // We don't know the exact size, but we can estimate. 1920x1080 jpg is roughly 1-2MB.
        // The measureSpeed function calculates speed based on bytes received, so this is mostly for the final calculation.
        const downloadSizeInBytes = 2 * 1024 * 1024; 
        const finalDownload = await measureSpeed(DOWNLOAD_URL, downloadSizeInBytes, setDownloadSpeed, testAbortController.current);
        setDownloadSpeed(finalDownload);

        await delay(500);

        setTestStep('upload');
        const uploadSizeInBytes = 5 * 1024 * 1024; // 5MB
        const uploadData = new Blob([new ArrayBuffer(uploadSizeInBytes)], { type: 'application/octet-stream' });
        const finalUpload = await measureSpeed(UPLOAD_URL, uploadSizeInBytes, setUploadSpeed, testAbortController.current);
        setUploadSpeed(finalUpload);
       
        await delay(500);

        setTestStep('finishing');
        
        const results: TestResults = {
            id: `test-${Date.now()}`,
            timestamp: Date.now(),
            downloadSpeed: parseFloat(finalDownload.toFixed(2)),
            uploadSpeed: parseFloat(finalUpload.toFixed(2)),
            latency: finalLatency,
            jitter: jitter,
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
  }, [networkInfo, jitter]);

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

// Create a null API route for upload test
export function POST() {
  return new NextResponse(null, { status: 200 });
}

export function HEAD() {
  return new NextResponse(null, { status: 200 });
}
