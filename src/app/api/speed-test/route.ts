
import { NextRequest } from 'next/server';
import speedTest from 'speedtest-net';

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


export async function GET(req: NextRequest) {
    const { write, close, stream } = createSseStream();

    const runTest = async () => {
        try {
            const test = speedTest({ acceptLicense: true, acceptGdpr: true });

            test.on('downloadprogress', (speed) => {
                write({ type: 'download', speed: parseFloat((speed / 1e6).toFixed(2)) });
            });

            test.on('uploadprogress', (speed) => {
                write({ type: 'upload', speed: parseFloat((speed / 1e6).toFixed(2)) });
            });
            
            test.on('error', (err) => {
                console.error(err);
                write({ error: 'A test error occurred: ' + err.message });
                close();
            });

            const results = await test;

            write({
                results: {
                    id: new Date().toISOString(),
                    timestamp: Date.now(),
                    downloadSpeed: parseFloat(results.download.bandwidth.toFixed(2)),
                    uploadSpeed: parseFloat(results.upload.bandwidth.toFixed(2)),
                    latency: parseFloat(results.ping.latency.toFixed(2)),
                    jitter: parseFloat(results.ping.jitter.toFixed(2)),
                },
            });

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
