import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { auth } from '@/app/api/auth/[...nextauth]/options';

export async function GET() {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get total stats
    const [
      totalProjects,
      totalArticles,
      totalContacts,
      totalComments,
      totalPageViews,
      totalProjectViews,
      totalUsers,
      totalArticleViews,
      pendingComments,
      approvedComments,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.article.count({ where: { published: true } }),
      prisma.contact.count(),
      prisma.comment.count(),
      prisma.pageView.count(),
      prisma.projectView.count(),
      prisma.user.count(),
      prisma.article.aggregate({
        _sum: { views: true },
        where: { published: true },
      }),
      prisma.comment.count({ where: { isApproved: false } }),
      prisma.comment.count({ where: { isApproved: true } }),
    ]);

    // Get recent stats (last 30 days)
    const [
      recentContacts,
      recentPageViews,
      recentProjectViews,
      recentArticles,
      recentComments,
    ] = await Promise.all([
      prisma.contact.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.pageView.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.projectView.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
      prisma.article.count({
        where: { 
          published: true,
          publishedAt: { gte: thirtyDaysAgo } 
        },
      }),
      prisma.comment.count({
        where: { createdAt: { gte: thirtyDaysAgo } },
      }),
    ]);

    // Get top projects by views
    const topProjects = await prisma.project.findMany({
      select: {
        id: true,
        title: true,
        views: true,
      },
      orderBy: { views: 'desc' },
      take: 5,
    });

    // Get top articles by views
    const topArticles = await prisma.article.findMany({
      where: { published: true },
      select: {
        id: true,
        slug: true,
        title: true,
        views: true,
        category: {
          select: {
            name: true,
            color: true,
          },
        },
      },
      orderBy: { views: 'desc' },
      take: 5,
    });

    // Get recent contacts
    const recentContactsList = await prisma.contact.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        message: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Get daily page views for last 30 days
    const dailyViews = await prisma.$queryRaw<
      Array<{ date: Date; count: number | bigint }>
    >`
      SELECT DATE("createdAt") as date, COUNT(*)::int as count
      FROM page_views
      WHERE "createdAt" >= ${thirtyDaysAgo}
      GROUP BY DATE("createdAt")
      ORDER BY DATE("createdAt") ASC
    `;

    return NextResponse.json({
      stats: {
        total: {
          projects: totalProjects,
          articles: totalArticles,
          contacts: totalContacts,
          comments: totalComments,
          pageViews: totalPageViews,
          projectViews: totalProjectViews,
          articleViews: totalArticleViews._sum.views || 0,
          users: totalUsers,
          pendingComments,
          approvedComments,
        },
        recent: {
          contacts: recentContacts,
          pageViews: recentPageViews,
          projectViews: recentProjectViews,
          articles: recentArticles,
          comments: recentComments,
        },
      },
      topProjects,
      topArticles,
      recentContacts: recentContactsList,
      dailyViews: dailyViews.map((v: { date: Date; count: number | bigint }) => ({
        date: v.date,
        count: Number(v.count),
      })),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
