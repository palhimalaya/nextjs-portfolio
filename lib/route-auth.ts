import { auth } from '@/app/api/auth/[...nextauth]/options';
import { NextResponse } from 'next/server';

type AuthenticatedSession = NonNullable<Awaited<ReturnType<typeof auth>>>;

type UserGuardResult =
  | { authorized: true; session: AuthenticatedSession }
  | { authorized: false; response: NextResponse };

type AdminGuardResult =
  | { authorized: true; session: AuthenticatedSession }
  | { authorized: false; response: NextResponse };

export async function requireUser(): Promise<UserGuardResult> {
  const session = await auth();

  if (!session?.user) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  return { authorized: true, session };
}

export async function requireAdmin(): Promise<AdminGuardResult> {
  const session = await auth();

  if (!session?.user) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (session.user.role !== 'ADMIN') {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { authorized: true, session };
}