import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const projectSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  content: z.string().optional(),
  images: z.array(z.string().url()).optional(),
  demoUrl: z.string().url().optional().or(z.literal('')),
  githubUrl: z.string().url().optional().or(z.literal('')),
  technologies: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  order: z.number().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Increment view count
    await prisma.project.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    // Get related projects
    const relatedProjects = await prisma.project.findMany({
      where: {
        id: { not: id },
        technologies: {
          hasSome: project.technologies.slice(0, 3),
        },
      },
      select: {
        id: true,
        title: true,
        description: true,
        images: true,
        technologies: true,
      },
      take: 3,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      project,
      relatedProjects,
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin.authorized) {
      return admin.response;
    }

    const body = await request.json();
    const { id } = await params;
    const validated = projectSchema.parse(body);

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...validated,
        demoUrl: validated.demoUrl === '' ? null : validated.demoUrl,
        githubUrl: validated.githubUrl === '' ? null : validated.githubUrl,
        content: validated.content === '' ? null : validated.content,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid project data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if (!admin.authorized) {
      return admin.response;
    }

    const { id } = await params;
    await prisma.project.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Project deleted' });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 }
    );
  }
}
