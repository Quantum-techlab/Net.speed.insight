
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


export async function GET(req: NextRequest) {
    const { write, close, stream } = createSseStream();

    const runTest = async () => {
        try {
            write({ error: 'The speed test functionality is temporarily unavailable. We are working on a fix.' });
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
