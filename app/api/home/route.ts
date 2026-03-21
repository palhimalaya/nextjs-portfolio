import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const siteSettingsPromise = (prisma as unknown as { siteSetting?: { findUnique: Function } }).siteSetting
      ? prisma.siteSetting.findUnique({
          where: { id: 'main' },
          select: { profileImage: true },
        })
      : prisma.$queryRaw<Array<{ profileImage: string | null }>>`
          SELECT "profileImage"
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

    const profileImage = Array.isArray(siteSettings)
      ? (siteSettings[0]?.profileImage ?? null)
      : (siteSettings?.profileImage ?? null);

    return NextResponse.json({
      techStack,
      companies,
      latestProjects,
      latestArticles,
      profileImage,
    });
  } catch (error) {
    console.error('Error fetching homepage data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch homepage data' },
      { status: 500 }
    );
  }
}
