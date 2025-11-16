import { NextResponse } from 'next/server';
import { auth } from '@/app/api/auth/[...nextauth]/options';

const client_id = process.env.SPOTIFY_CLIENT_ID!;
const redirect_uri = process.env.NEXTAUTH_URL + '/api/spotify/callback';

const scopes = [
  'user-read-currently-playing',
  'user-read-playback-state',
];

export async function GET() {
  const session = await auth();
  
  if (!session || !session.user) {
    return NextResponse.json(
      { error: 'Unauthorized. Please sign in as admin.' },
      { status: 401 }
    );
  }

  if (session.user.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Forbidden. Admin access required.' },
      { status: 403 }
    );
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
