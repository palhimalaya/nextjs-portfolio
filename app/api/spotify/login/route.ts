import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/route-auth';

const client_id = process.env.SPOTIFY_CLIENT_ID!;
const redirect_uri = process.env.NEXTAUTH_URL + '/api/spotify/callback';

const scopes = [
  'user-read-currently-playing',
  'user-read-playback-state',
];

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.authorized) {
    return admin.response;
  }

  const params = new URLSearchParams({
    client_id,
    response_type: 'code',
    redirect_uri,
    scope: scopes.join(' '),
  });

  const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
  
  return NextResponse.redirect(authUrl);
}
