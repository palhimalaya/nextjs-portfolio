import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const companySchema = z.object({
  name: z.string().min(1),
  logo: z.string().optional(),
  location: z.string().optional(),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const companies = await prisma.company.findMany({
      include: {
        positions: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(companies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    return NextResponse.json(
      { error: 'Failed to fetch companies' },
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
    const validated = companySchema.parse(body);

    const company = await prisma.company.create({
      data: validated,
      include: { positions: true },
    });

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error creating company:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid company data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create company' },
      { status: 500 }
    );
  }
}
