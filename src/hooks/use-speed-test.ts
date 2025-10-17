'use client';
import { useState, useCallback, useRef } from 'react';
import type { TestResults, NetworkInfo, SpeedMeasurement } from '@/lib/types';
import { saveTestResult } from '@/lib/history';
// import { Client } from '@m-lab/ndt7';

export type TestState = 'idle' | 'testing' | 'finished' | 'error';
export type TestStep = 'connecting' | 'download' | 'upload' | 'finishing';

export const useSpeedTest = (networkInfo: NetworkInfo | null) => {
  const [testState, setTestState] = useState<TestState>('idle');
  const [testStep, setTestStep] = useState<TestStep | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [finalResults, setFinalResults] = useState<TestResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clientRef = useRef<any | null>(null);
  const latencySamplesRef = useRef<number[]>([]);

  const calculateJitter = (samples: number[]) => {
    if (samples.length < 2) return 0;
    const differences = [];
    for (let i = 1; i < samples.length; i++) {
      differences.push(Math.abs(samples[i] - samples[i - 1]));
    }
    const sum = differences.reduce((a, b) => a + b, 0);
    return parseFloat((sum / differences.length).toFixed(2));
  };

  const startTest = useCallback(async () => {
    setError('The speed test functionality is temporarily unavailable. We are working on a fix.');
    setTestState('error');
    return;

    // if (!networkInfo) {
    //   setError('Network information is not available. Please try again later.');
    //   setTestState('error');
    //   return;
    // }

    // setTestState('testing');
    // setTestStep('connecting');
    // setDownloadSpeed(0);
    // setUploadSpeed(0);
    // setFinalResults(null);
    // setError(null);
    // latencySamplesRef.current = [];

    // const client = new Client();
    // clientRef.current = client;

    // client.on('download-measurement', (data: SpeedMeasurement) => {
    //   setTestStep('download');
    //   if (data.Bps) {
    //     setDownloadSpeed(data.Bps / 1e6); // Convert to Mbps
    //   }
    //   if (data.TCPInfo?.RTT) {
    //     latencySamplesRef.current.push(data.TCPInfo.RTT / 1000); // RTT is in microseconds
    //   }
    // });

    // client.on('upload-measurement', (data: SpeedMeasurement) => {
    //   setTestStep('upload');
    //   if (data.Bps) {
    //     setUploadSpeed(data.Bps / 1e6);
    //   }
    // });

    // try {
    //   await client.start();
    //   setTestStep('finishing');

    //   const latencies = latencySamplesRef.current.filter((l) => l > 0);
    //   const minLatency =
    //     latencies.length > 0 ? parseFloat(Math.min(...latencies).toFixed(2)) : 0;
    //   const jitter = calculateJitter(latencies);

    //   const downloadData = (client as any).downloadData;
    //   const uploadData = (client as any).uploadData;
      
    //   const finalDownload = downloadData?.MeanClientMbps || 0;
    //   const finalUpload = uploadData?.MeanClientMbps || 0;

    //   const results: TestResults = {
    //     id: new Date().toISOString(),
    //     timestamp: Date.now(),
    //     downloadSpeed: parseFloat(finalDownload.toFixed(2)),
    //     uploadSpeed: parseFloat(finalUpload.toFixed(2)),
    //     latency: minLatency,
    //     jitter,
    //     networkInfo,
    //   };

    //   setFinalResults(results);
    //   saveTestResult(results);
    //   setTestState('finished');
    // } catch (err) {
    //   console.error(err);
    //   const errorMessage =
    //     err instanceof Error
    //       ? err.message
    //       : 'An unknown error occurred during the test.';
    //   setError(errorMessage);
    //   setTestState('error');
    // }
  }, [networkInfo]);

  const resetTest = () => {
    if (clientRef.current) {
        clientRef.current.removeAllListeners();
        clientRef.current = null;
    }
    setTestState('idle');
    setTestStep(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);
    setFinalResults(null);
    setError(null);
  };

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
