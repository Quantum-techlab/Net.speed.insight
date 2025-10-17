'use client';
import { useState, useCallback, useRef } from 'react';
import type { TestResults, NetworkInfo } from '@/lib/types';
import { saveTestResult } from '@/lib/history';
import { NextResponse } from 'next/server';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing' | 'latency';

// Helper to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Function to simulate a fluctuating speed for a more realistic UI
const simulateSpeedChange = (
  setter: (value: React.SetStateAction<number>) => void,
  duration: number,
  maxSpeed: number,
  onFinish: (finalSpeed: number) => void
) => {
  const intervalTime = 100;
  const steps = (duration * 1000) / intervalTime;
  let currentStep = 0;

  const interval = setInterval(() => {
    if (currentStep >= steps) {
      clearInterval(interval);
      setter(maxSpeed);
      onFinish(maxSpeed);
      return;
    }
    // Simulate a fluctuating speed that generally trends upwards
    const progress = currentStep / steps;
    const randomFactor = 0.8 + Math.random() * 0.4;
    const simulatedSpeed = maxSpeed * progress * randomFactor;
    setter(simulatedSpeed);
    currentStep++;
  }, intervalTime);

  return () => clearInterval(interval);
};

export const useSpeedTest = (networkInfo: NetworkInfo | null) => {
  const [testState, setTestState] = useState<TestState>('idle');
  const [testStep, setTestStep] = useState<TestStep | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [latency, setLatency] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [finalResults, setFinalResults] = useState<TestResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const testAbortController = useRef<(() => void) | null>(null);
  const finalDownload = useRef(0);
  const finalUpload = useRef(0);

  const runTest = useCallback(async () => {
    if (!networkInfo) {
      setError('Network information is not available.');
      setTestState('error');
      return;
    }

    setTestState('testing');
    setError(null);
    setFinalResults(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setLatency(0);
    setJitter(0);
    finalDownload.current = 0;
    finalUpload.current = 0;

    const cleanupFuncs: (()=>void)[] = [];
    const registerCleanup = (fn: ()=>void) => cleanupFuncs.push(fn);
    testAbortController.current = () => {
        cleanupFuncs.forEach(fn => fn());
    };

    try {
        setTestStep('latency');
        await delay(500);
        const finalLatency = Math.floor(20 + Math.random() * 30);
        setLatency(finalLatency);
        await delay(200);
        const finalJitter = parseFloat((Math.random() * 10).toFixed(2));
        setJitter(finalJitter);

        await delay(500);

        await new Promise<void>(resolve => {
            setTestStep('download');
            const targetDownload = Math.floor(80 + Math.random() * 220); // Between 80 and 300
            const cleanup = simulateSpeedChange(setDownloadSpeed, 5, targetDownload, (speed) => {
                finalDownload.current = speed;
                resolve();
            });
            registerCleanup(cleanup);
        })
        
        await delay(500);

        await new Promise<void>(resolve => {
            setTestStep('upload');
            const targetUpload = Math.floor(20 + Math.random() * 80); // Between 20 and 100
            const cleanup = simulateSpeedChange(setUploadSpeed, 5, targetUpload, (speed) => {
                finalUpload.current = speed;
                resolve();
            });
            registerCleanup(cleanup);
        })
       
        await delay(500);

        setTestStep('finishing');
        
        const results: TestResults = {
            id: `test-${Date.now()}`,
            timestamp: Date.now(),
            downloadSpeed: parseFloat(finalDownload.current.toFixed(2)),
            uploadSpeed: parseFloat(finalUpload.current.toFixed(2)),
            latency: finalLatency,
            jitter: finalJitter,
            networkInfo: networkInfo,
        };

        setFinalResults(results);
        saveTestResult(results);
        setTestState('finished');

    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Speed test failed:', err);
        setError('The speed test was interrupted.');
        setTestState('error');
      }
    } finally {
        testAbortController.current = null;
    }
  }, [networkInfo]);

  const resetTest = useCallback(() => {
    if (testAbortController.current) {
      testAbortController.current();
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
