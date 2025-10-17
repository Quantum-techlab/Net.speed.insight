import { NextResponse } from "next/server";

export async function POST(req: Request) {
    // Consume the request body to allow the client to measure upload speed
    await req.text();
    return new NextResponse(null, { status: 200 });
}

export async function HEAD(req: Request) {
    return new NextResponse(null, { status: 200 });
}
