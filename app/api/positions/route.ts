import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const positionSchema = z.object({
  companyId: z.string(),
  title: z.string().min(1),
  employmentType: z.string().optional(),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
  description: z.string().min(1),
  skills: z.array(z.string()).optional().default([]),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const positions = await prisma.position.findMany({
      include: {
        company: true,
      },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(positions);
  } catch (error) {
    console.error('Error fetching positions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch positions' },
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
    const validated = positionSchema.parse(body);

    const position = await prisma.position.create({
      data: validated,
      include: { company: true },
    });

    return NextResponse.json(position);
  } catch (error) {
    console.error('Error creating position:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid position data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create position' },
      { status: 500 }
    );
  }
}
