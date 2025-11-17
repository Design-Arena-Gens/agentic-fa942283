import { NextRequest, NextResponse } from 'next/server'

// Optional Instagram Graph API integration
// Requires env: IG_USER_ID, IG_ACCESS_TOKEN (long-lived)
// Usage: POST { videoUrl: string; caption: string }

const IG_GRAPH = 'https://graph.facebook.com/v20.0';

export async function POST(req: NextRequest) {
  const { videoUrl, caption } = await req.json();
  const IG_USER_ID = process.env.IG_USER_ID;
  const IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;

  if (!IG_USER_ID || !IG_ACCESS_TOKEN) {
    return NextResponse.json({ error: 'Server not configured with IG credentials' }, { status: 400 });
  }

  if (!videoUrl || typeof videoUrl !== 'string') {
    return NextResponse.json({ error: 'videoUrl required (public HTTPS MP4 URL)' }, { status: 400 });
  }

  try {
    // 1) Create video container (Reels)
    const containerRes = await fetch(`${IG_GRAPH}/${IG_USER_ID}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        media_type: 'VIDEO',
        video_url: videoUrl,
        caption: caption || '',
        access_token: IG_ACCESS_TOKEN,
      })
    });

    const containerJson: any = await containerRes.json();
    if (!containerRes.ok) {
      return NextResponse.json({ step: 'create_container', error: containerJson }, { status: 400 });
    }

    const creationId = containerJson.id as string;

    // 2) Publish container
    const publishRes = await fetch(`${IG_GRAPH}/${IG_USER_ID}/media_publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        creation_id: creationId,
        access_token: IG_ACCESS_TOKEN,
      })
    });

    const publishJson: any = await publishRes.json();
    if (!publishRes.ok) {
      return NextResponse.json({ step: 'publish', error: publishJson }, { status: 400 });
    }

    return NextResponse.json({ ok: true, id: publishJson.id, creationId });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unexpected error' }, { status: 500 });
  }
}
