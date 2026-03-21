import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin.authorized) {
      return admin.response;
    }

    const delegate = (prisma as unknown as { siteSetting?: { upsert: Function } }).siteSetting;

    let settings: {
      id: string;
      profileImage: string | null;
      projectsBuiltValue: string | null;
      yearsExperienceValue: string | null;
      clientFocusValue: string | null;
      updatedAt: Date | string;
    };

    if (delegate) {
      settings = await prisma.siteSetting.upsert({
        where: { id: 'main' },
        update: {},
        create: { id: 'main' },
        select: {
          id: true,
          profileImage: true,
          projectsBuiltValue: true,
          yearsExperienceValue: true,
          clientFocusValue: true,
          updatedAt: true,
        },
      });
    } else {
      await prisma.$executeRaw`
        INSERT INTO "site_settings" ("id", "createdAt", "updatedAt")
        VALUES ('main', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT ("id") DO NOTHING
      `;

      const rows = await prisma.$queryRaw<Array<{
        id: string;
        profileImage: string | null;
        projectsBuiltValue: string | null;
        yearsExperienceValue: string | null;
        clientFocusValue: string | null;
        updatedAt: Date;
      }>>`
        SELECT "id", "profileImage", "projectsBuiltValue", "yearsExperienceValue", "clientFocusValue", "updatedAt"
        FROM "site_settings"
        WHERE "id" = 'main'
        LIMIT 1
      `;

      settings = rows[0] ?? {
        id: 'main',
        profileImage: null,
        projectsBuiltValue: '10+',
        yearsExperienceValue: '3+',
        clientFocusValue: '100%',
        updatedAt: new Date(),
      };
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to fetch site settings:', error);
    return NextResponse.json({ error: 'Failed to fetch site settings' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin.authorized) {
      return admin.response;
    }

    const {
      profileImage,
      projectsBuiltValue,
      yearsExperienceValue,
      clientFocusValue,
    } = await req.json();

    if (profileImage !== undefined && profileImage !== null && typeof profileImage !== 'string') {
      return NextResponse.json({ error: 'Invalid profile image' }, { status: 400 });
    }

    const heroFields = [
      ['projectsBuiltValue', projectsBuiltValue],
      ['yearsExperienceValue', yearsExperienceValue],
      ['clientFocusValue', clientFocusValue],
    ] as const;

    for (const [field, value] of heroFields) {
      if (value !== undefined && value !== null && typeof value !== 'string') {
        return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
      }
    }

    const delegate = (prisma as unknown as { siteSetting?: { upsert: Function } }).siteSetting;

    let settings: {
      id: string;
      profileImage: string | null;
      projectsBuiltValue: string | null;
      yearsExperienceValue: string | null;
      clientFocusValue: string | null;
      updatedAt: Date | string;
    };

    const updateData = {
      ...(profileImage !== undefined ? { profileImage } : {}),
      ...(projectsBuiltValue !== undefined ? { projectsBuiltValue } : {}),
      ...(yearsExperienceValue !== undefined ? { yearsExperienceValue } : {}),
      ...(clientFocusValue !== undefined ? { clientFocusValue } : {}),
    };

    const normalizedProfileImage = profileImage ?? null;
    const normalizedProjectsBuiltValue = projectsBuiltValue ?? null;
    const normalizedYearsExperienceValue = yearsExperienceValue ?? null;
    const normalizedClientFocusValue = clientFocusValue ?? null;

    if (delegate) {
      settings = await prisma.siteSetting.upsert({
        where: { id: 'main' },
        update: updateData,
        create: {
          id: 'main',
          profileImage: profileImage ?? null,
          projectsBuiltValue: projectsBuiltValue ?? '10+',
          yearsExperienceValue: yearsExperienceValue ?? '3+',
          clientFocusValue: clientFocusValue ?? '100%',
        },
        select: {
          id: true,
          profileImage: true,
          projectsBuiltValue: true,
          yearsExperienceValue: true,
          clientFocusValue: true,
          updatedAt: true,
        },
      });
    } else {
      await prisma.$executeRaw`
        INSERT INTO "site_settings" ("id", "profileImage", "projectsBuiltValue", "yearsExperienceValue", "clientFocusValue", "createdAt", "updatedAt")
        VALUES (
          'main',
          ${normalizedProfileImage},
          ${projectsBuiltValue ?? '10+'},
          ${yearsExperienceValue ?? '3+'},
          ${clientFocusValue ?? '100%'},
          CURRENT_TIMESTAMP,
          CURRENT_TIMESTAMP
        )
        ON CONFLICT ("id") DO UPDATE
        SET "profileImage" = COALESCE(${normalizedProfileImage}, "site_settings"."profileImage"),
            "projectsBuiltValue" = COALESCE(${normalizedProjectsBuiltValue}, "site_settings"."projectsBuiltValue"),
            "yearsExperienceValue" = COALESCE(${normalizedYearsExperienceValue}, "site_settings"."yearsExperienceValue"),
            "clientFocusValue" = COALESCE(${normalizedClientFocusValue}, "site_settings"."clientFocusValue"),
            "updatedAt" = CURRENT_TIMESTAMP
      `;

      const rows = await prisma.$queryRaw<Array<{
        id: string;
        profileImage: string | null;
        projectsBuiltValue: string | null;
        yearsExperienceValue: string | null;
        clientFocusValue: string | null;
        updatedAt: Date;
      }>>`
        SELECT "id", "profileImage", "projectsBuiltValue", "yearsExperienceValue", "clientFocusValue", "updatedAt"
        FROM "site_settings"
        WHERE "id" = 'main'
        LIMIT 1
      `;

      settings = rows[0] ?? {
        id: 'main',
        profileImage: profileImage ?? null,
        projectsBuiltValue: projectsBuiltValue ?? '10+',
        yearsExperienceValue: yearsExperienceValue ?? '3+',
        clientFocusValue: clientFocusValue ?? '100%',
        updatedAt: new Date(),
      };
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error('Failed to update site settings:', error);
    return NextResponse.json({ error: 'Failed to update site settings' }, { status: 500 });
  }
}
