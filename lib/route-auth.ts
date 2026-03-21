import { auth } from '@/app/api/auth/[...nextauth]/options';
import { NextResponse } from 'next/server';

type AuthenticatedSession = {
  user: {
    id: string;
    role: string;
  };
};

type UserGuardResult =
  | { authorized: true; session: AuthenticatedSession }
  | { authorized: false; response: NextResponse };

type AdminGuardResult =
  | { authorized: true; session: AuthenticatedSession }
  | { authorized: false; response: NextResponse };

export async function requireUser(): Promise<UserGuardResult> {
  const session = await auth();

  if (
    !session ||
    !session.user ||
    typeof session.user.id !== 'string' ||
    typeof session.user.role !== 'string'
  ) {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  return {
    authorized: true,
    session: {
      user: {
        id: session.user.id,
        role: session.user.role,
      },
    },
  };
}

export async function requireAdmin(): Promise<AdminGuardResult> {
  const user = await requireUser();

  if (!user.authorized) {
    return user;
  }

  if (user.session.user.role !== 'ADMIN') {
    return {
      authorized: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { authorized: true, session: user.session };
}