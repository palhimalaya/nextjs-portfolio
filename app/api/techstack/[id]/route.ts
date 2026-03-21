import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const techStackSchema = z.object({
  name: z.string().min(1).optional(),
  icon: z.string().min(1).optional(),
  color: z.string().optional(),
  order: z.number().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const techStack = await prisma.techStack.findUnique({
      where: { id },
    });

    if (!techStack) {
      return NextResponse.json(
        { error: 'Tech stack not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(techStack);
  } catch (error) {
    console.error('Error fetching tech stack:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tech stack' },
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
    const validated = techStackSchema.parse(body);
    const { id } = await params;

    const techStack = await prisma.techStack.update({
      where: { id },
      data: validated,
    });

    return NextResponse.json(techStack);
  } catch (error) {
    console.error('Error updating tech stack:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid tech stack data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update tech stack' },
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
    await prisma.techStack.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Tech stack deleted' });
  } catch (error) {
    console.error('Error deleting tech stack:', error);
    return NextResponse.json(
      { error: 'Failed to delete tech stack' },
      { status: 500 }
    );
  }
}
