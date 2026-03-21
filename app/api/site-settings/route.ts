import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/app/api/auth/[...nextauth]/options';

export async function GET() {
  try {
    const session = await auth();

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const delegate = (prisma as unknown as { siteSetting?: { upsert: Function } }).siteSetting;

    let settings: { id: string; profileImage: string | null; updatedAt: Date | string };

    if (delegate) {
      settings = await prisma.siteSetting.upsert({
        where: { id: 'main' },
        update: {},
        create: { id: 'main' },
        select: { id: true, profileImage: true, updatedAt: true },
      });
    } else {
      await prisma.$executeRaw`
        INSERT INTO "site_settings" ("id", "createdAt", "updatedAt")
        VALUES ('main', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT ("id") DO NOTHING
      `;

      const rows = await prisma.$queryRaw<Array<{ id: string; profileImage: string | null; updatedAt: Date }>>`
        SELECT "id", "profileImage", "updatedAt"
        FROM "site_settings"
        WHERE "id" = 'main'
        LIMIT 1
      `;

      settings = rows[0] ?? { id: 'main', profileImage: null, updatedAt: new Date() };
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to fetch site settings:', error);
    return NextResponse.json({ error: 'Failed to fetch site settings' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { profileImage } = await req.json();

    if (profileImage !== null && typeof profileImage !== 'string') {
      return NextResponse.json({ error: 'Invalid profile image' }, { status: 400 });
    }

    const delegate = (prisma as unknown as { siteSetting?: { upsert: Function } }).siteSetting;

    let settings: { id: string; profileImage: string | null; updatedAt: Date | string };

    if (delegate) {
      settings = await prisma.siteSetting.upsert({
        where: { id: 'main' },
        update: { profileImage },
        create: { id: 'main', profileImage },
        select: { id: true, profileImage: true, updatedAt: true },
      });
    } else {
      await prisma.$executeRaw`
        INSERT INTO "site_settings" ("id", "profileImage", "createdAt", "updatedAt")
        VALUES ('main', ${profileImage}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT ("id") DO UPDATE
        SET "profileImage" = EXCLUDED."profileImage",
            "updatedAt" = CURRENT_TIMESTAMP
      `;

      const rows = await prisma.$queryRaw<Array<{ id: string; profileImage: string | null; updatedAt: Date }>>`
        SELECT "id", "profileImage", "updatedAt"
        FROM "site_settings"
        WHERE "id" = 'main'
        LIMIT 1
      `;

      settings = rows[0] ?? { id: 'main', profileImage, updatedAt: new Date() };
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to update site settings:', error);
    return NextResponse.json({ error: 'Failed to update site settings' }, { status: 500 });
  }
}
