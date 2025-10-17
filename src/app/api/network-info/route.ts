import { NextResponse, NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Forward the user's IP address to the external service.
    // Use `x-forwarded-for` header from Vercel/Cloud providers, or fallback to IP.
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || request.ip;
    
    // If we have an IP, get geo-data. If not (e.g. localhost), ipapi will use its own detected IP.
    const apiUrl = ip ? `https://ipapi.co/${ip}/json/` : 'https://ipapi.co/json/';

    const res = await fetch(apiUrl, {
      next: { revalidate: 0 } // Don't cache
    });
    
    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to fetch network info from ipapi.co: ${res.statusText} - ${errorText}`);
    }
    const data = await res.json();

    if (data.error) {
      throw new Error(data.reason);
    }

    return NextResponse.json({
        ip: data.ip,
        isp: data.org,
        city: data.city,
        country: data.country_name,
    });
  } catch (error: any) {
    console.error('Error fetching network info:', error);
    // Return a structured error
    return NextResponse.json(
      { error: 'Could not fetch network details.', details: error.message }, 
      { status: 500 }
    );
  }
}
