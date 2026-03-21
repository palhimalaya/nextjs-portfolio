import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const positionSchema = z.object({
  companyId: z.string().optional(),
  title: z.string().min(1).optional(),
  employmentType: z.string().optional(),
  startDate: z.string().min(1).optional(),
  endDate: z.string().optional(),
  description: z.string().min(1).optional(),
  skills: z.array(z.string()).optional(),
  order: z.number().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const position = await prisma.position.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!position) {
      return NextResponse.json(
        { error: 'Position not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(position);
  } catch (error) {
    console.error('Error fetching position:', error);
    return NextResponse.json(
      { error: 'Failed to fetch position' },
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
    const validated = positionSchema.parse(body);
    const { id } = await params;

    const position = await prisma.position.update({
      where: { id },
      data: validated,
      include: { company: true },
    });

    return NextResponse.json(position);
  } catch (error) {
    console.error('Error updating position:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid position data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update position' },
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
    await prisma.position.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Position deleted' });
  } catch (error) {
    console.error('Error deleting position:', error);
    return NextResponse.json(
      { error: 'Failed to delete position' },
      { status: 500 }
    );
  }
}
