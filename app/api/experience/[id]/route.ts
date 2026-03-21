import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const experienceSchema = z.object({
  role: z.string().min(1).optional(),
  company: z.string().min(1).optional(),
  period: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  order: z.number().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const experience = await prisma.experience.findUnique({
      where: { id },
    });

    if (!experience) {
      return NextResponse.json(
        { error: 'Experience not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(experience);
  } catch (error) {
    console.error('Error fetching experience:', error);
    return NextResponse.json(
      { error: 'Failed to fetch experience' },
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
    const validated = experienceSchema.parse(body);
    const { id } = await params;

    const experience = await prisma.experience.update({
      where: { id },
      data: validated,
    });

    return NextResponse.json(experience);
  } catch (error) {
    console.error('Error updating experience:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid experience data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update experience' },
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
    await prisma.experience.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Experience deleted' });
  } catch (error) {
    console.error('Error deleting experience:', error);
    return NextResponse.json(
      { error: 'Failed to delete experience' },
      { status: 500 }
    );
  }
}
