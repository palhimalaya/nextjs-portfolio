import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const experienceSchema = z.object({
  role: z.string().min(1),
  company: z.string().min(1),
  period: z.string().min(1),
  description: z.string().min(1),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const experiences = await prisma.experience.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(experiences);
  } catch (error) {
    console.error('Error fetching experiences:', error);
    return NextResponse.json(
      { error: 'Failed to fetch experiences' },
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
    const validated = experienceSchema.parse(body);

    const experience = await prisma.experience.create({
      data: validated,
    });

    return NextResponse.json(experience);
  } catch (error) {
    console.error('Error creating experience:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid experience data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create experience' },
      { status: 500 }
    );
  }
}
