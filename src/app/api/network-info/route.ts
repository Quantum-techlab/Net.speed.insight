import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch('https://ipapi.co/json/', {
      next: { revalidate: 0 } // Don't cache
    });
    if (!res.ok) {
        throw new Error(`Failed to fetch network info: ${res.statusText}`);
    }
    const data = await res.json();
    return NextResponse.json({
        ip: data.ip,
        isp: data.org,
        city: data.city,
        country: data.country_name,
    });
  } catch (error: any) {
    console.error('Error fetching network info:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
