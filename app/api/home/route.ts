import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const siteSettingsPromise = (prisma as unknown as { siteSetting?: { findUnique: Function } }).siteSetting
      ? prisma.siteSetting.findUnique({
          where: { id: 'main' },
          select: {
            profileImage: true,
            projectsBuiltValue: true,
            yearsExperienceValue: true,
            clientFocusValue: true,
          },
        })
      : prisma.$queryRaw<Array<{
          profileImage: string | null;
          projectsBuiltValue: string | null;
          yearsExperienceValue: string | null;
          clientFocusValue: string | null;
        }>>`
          SELECT "profileImage", "projectsBuiltValue", "yearsExperienceValue", "clientFocusValue"
          FROM "site_settings"
          WHERE "id" = 'main'
          LIMIT 1
        `;

    const [techStack, companies, latestProjects, latestArticles, siteSettings] = await Promise.all([
      prisma.techStack.findMany({ orderBy: { order: 'asc' } }),
      prisma.company.findMany({ 
        include: { 
          positions: { 
            orderBy: { order: 'asc' },
          } 
        },
        orderBy: { order: 'asc' } 
      }),
      prisma.project.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
        take: 6,
      }),
      prisma.article.findMany({
        where: { published: true },
        orderBy: { publishedAt: 'desc' },
        take: 6,
        include: {
          category: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      siteSettingsPromise,
    ]);

    const settings = Array.isArray(siteSettings) ? siteSettings[0] : siteSettings;

    const profileImage = settings?.profileImage ?? null;
    const heroStats = {
      projectsBuiltValue: settings?.projectsBuiltValue ?? '10+',
      yearsExperienceValue: settings?.yearsExperienceValue ?? '3+',
      clientFocusValue: settings?.clientFocusValue ?? '100%',
    };

    return NextResponse.json({
      techStack,
      companies,
      latestProjects,
      latestArticles,
      profileImage,
      heroStats,
    });
  } catch (error) {
    console.error('Error fetching homepage data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch homepage data' },
      { status: 500 }
    );
  }
}
