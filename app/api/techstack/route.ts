import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const techStackSchema = z.object({
  name: z.string().min(1),
  icon: z.string().min(1),
  color: z.string().optional(),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const techStack = await prisma.techStack.findMany({
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(techStack);
  } catch (error) {
    console.error('Error fetching tech stack:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tech stack' },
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
    const validated = techStackSchema.parse(body);

    const techStack = await prisma.techStack.create({
      data: validated,
    });

    return NextResponse.json(techStack);
  } catch (error) {
    console.error('Error creating tech stack:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid tech stack data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create tech stack' },
      { status: 500 }
    );
  }
}
