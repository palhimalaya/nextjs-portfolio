import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

export async function POST(request: Request) {
  try {
    const { projectId } = await request.json();
    const headersList = await headers();
    
    const ipAddress = headersList.get('x-forwarded-for') || 
                     headersList.get('x-real-ip') || 
                     'unknown';

    // Track project view
    await prisma.projectView.create({
      data: {
        projectId,
        ipAddress,
      },
    });

    // Increment project views counter
    await prisma.project.update({
      where: { id: projectId },
      data: { views: { increment: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Project view tracking error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
