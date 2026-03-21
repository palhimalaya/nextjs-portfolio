import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  content: z.string().optional(),
  images: z.array(z.string().url()),
  demoUrl: z.string().url().optional().or(z.literal('')),
  githubUrl: z.string().url().optional().or(z.literal('')),
  technologies: z.array(z.string()),
  featured: z.boolean().optional(),
  order: z.number().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const search = searchParams.get('search') || '';
    const featured = searchParams.get('featured');
    const tags = searchParams.get('tags');

    const skip = (page - 1) * pageSize;

    // Build where clause
    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
        { technologies: { has: search } },
      ];
    }

    // Featured filter
    if (featured === 'true') {
      where.featured = true;
    }

    if (tags) {
      const tagArray = tags.split(',').filter(Boolean);
      if (tagArray.length > 0) {
        where.AND = tagArray.map(tag => ({
          technologies: { has: tag }
        }));
      }
    }

    // Get total count for pagination
    const total = await prisma.project.count({ where });

    // Get paginated projects
    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      skip,
      take: pageSize,
    });

    return NextResponse.json({
      data: projects,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if (!admin.authorized) {
      return admin.response;
    }

    const body = await request.json();
    const validated = projectSchema.parse(body);

    // Get the last project's order value
    const lastProject = await prisma.project.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const project = await prisma.project.create({
      data: {
        ...validated,
        demoUrl: validated.demoUrl || null,
        githubUrl: validated.githubUrl || null,
        content: validated.content || null,
        order: validated.order ?? (lastProject?.order ?? 0) + 1,
        userId: undefined,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid project data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}
