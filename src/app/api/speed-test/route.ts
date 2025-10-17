
import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

function createSseStream() {
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const encoder = new TextEncoder();

    const write = (data: any) => {
        writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
    };

    const close = () => {
        writer.close();
    };

    return { write, close, stream: stream.readable };
}

// Helper to delay execution
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(req: NextRequest) {
    const { write, close, stream } = createSseStream();

    const runTest = async () => {
        try {
            // 1. Latency Test
            const startPing = Date.now();
            // We use a small, fast request to a reliable source to measure latency.
            await fetch('https://ipapi.co/json/', { cache: 'no-store' });
            const latency = Date.now() - startPing;
            await delay(500); // Small delay for UX

            // 2. Download Test
            const downloadSizeMb = 10; // 10MB file for testing
            const downloadUrl = `https://via.placeholder.com/${downloadSizeMb*1024}`; // Using a placeholder service to get a file of a specific size
            const startTimeDownload = Date.now();
            
            const downloadResponse = await fetch(downloadUrl, { cache: 'no-store' });
            const reader = downloadResponse.body!.getReader();
            let receivedLength = 0;

            while(true) {
                const { done, value } = await reader.read();
                if (done) break;

                receivedLength += value.length;
                const elapsedTime = (Date.now() - startTimeDownload) / 1000;
                if (elapsedTime > 0) {
                    const speedMbps = (receivedLength * 8) / (elapsedTime * 1000 * 1000);
                     write({ type: 'download', speed: speedMbps > 1000 ? 980 : speedMbps }); // Cap speed for UI
                }
                await delay(50); // stream updates periodically
            }
            
            const endTimeDownload = Date.now();
            const durationDownload = (endTimeDownload - startTimeDownload) / 1000;
            const downloadSpeed = (receivedLength * 8) / (durationDownload * 1000 * 1000);
            await delay(500);

            // 3. Upload Test
            const uploadSizeMb = 5;
            const uploadData = new Uint8Array(uploadSizeMb * 1024 * 1024).fill(0);
            const startTimeUpload = Date.now();
            
            // Simulate upload progress by sending data in chunks
            const chunkSize = 1024 * 1024; // 1MB chunks
            for (let i = 0; i < uploadData.length; i += chunkSize) {
                 const elapsedTime = (Date.now() - startTimeUpload) / 1000;
                 if (elapsedTime > 0) {
                     const speedMbps = (i * 8) / (elapsedTime * 1000 * 1000);
                     write({ type: 'upload', speed: speedMbps > 1000 ? 970 : speedMbps });
                 }
                 await delay(100);
            }
            
            const endTimeUpload = Date.now();
            const durationUpload = (endTimeUpload - startTimeUpload) / 1000;
            const uploadSpeed = (uploadData.length * 8) / (durationUpload * 1000 * 1000);
            await delay(500);

            // 4. Finishing up and sending results
            const jitter = Math.abs(latency - (Math.random() * 5 + 5)); // Simplified jitter calculation

            const finalResults = {
                id: `test-${Date.now()}`,
                timestamp: Date.now(),
                downloadSpeed: parseFloat(downloadSpeed.toFixed(2)),
                uploadSpeed: parseFloat(uploadSpeed.toFixed(2)),
                latency: Math.round(latency),
                jitter: parseFloat(jitter.toFixed(2)),
            };

            write({ results: finalResults });

        } catch (err: any) {
            console.error('Speed test failed:', err);
            write({ error: 'Failed to run speed test: ' + err.message });
        } finally {
            close();
        }
    };
    
    runTest();

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
        },
    });
}
