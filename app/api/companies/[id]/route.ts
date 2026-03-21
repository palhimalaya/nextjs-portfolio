import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/route-auth';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const companySchema = z.object({
  name: z.string().min(1).optional(),
  logo: z.string().optional(),
  location: z.string().optional(),
  order: z.number().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const company = await prisma.company.findUnique({
      where: { id },
      include: { positions: { orderBy: { order: 'asc' } } },
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Company not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error fetching company:', error);
    return NextResponse.json(
      { error: 'Failed to fetch company' },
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
    const validated = companySchema.parse(body);
    const { id } = await params;

    const company = await prisma.company.update({
      where: { id },
      data: validated,
      include: { positions: true },
    });

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error updating company:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid company data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to update company' },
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
    await prisma.company.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Company deleted' });
  } catch (error) {
    console.error('Error deleting company:', error);
    return NextResponse.json(
      { error: 'Failed to delete company' },
      { status: 500 }
    );
  }
}
