import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/api/auth/[...nextauth]/options';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const commentSchema = z.object({
  content: z.string().min(1).max(5000),
  isAnonymous: z.boolean().optional().default(false),
});

// GET /api/articles/[id]/comments - Get comments for an article
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    const skip = (page - 1) * pageSize;

    // Try to find article by ID first, then by slug
    let article = await prisma.article.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!article) {
      // Try to find by slug
      article = await prisma.article.findUnique({
        where: { slug: id },
        select: { id: true },
      });
    }

    if (!article) {
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404 }
      );
    }

    // Get total count
    const total = await prisma.comment.count({
      where: {
        articleId: article.id,
        isApproved: true,
      },
    });

    // Get paginated comments
    const comments = await prisma.comment.findMany({
      where: {
        articleId: article.id,
        isApproved: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    });

    // Map comments to hide user info if anonymous
    const mappedComments = comments.map((comment: typeof comments[number]) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      isAnonymous: comment.isAnonymous,
      user: comment.isAnonymous
        ? { id: 'anonymous', name: 'Anonymous', image: null }
        : comment.user,
    }));

    return NextResponse.json({
      comments: mappedComments,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

// POST /api/articles/[id]/comments - Create a new comment
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const validated = commentSchema.parse(body);

    // Try to find article by ID first, then by slug
    let article = await prisma.article.findUnique({
      where: { id, published: true },
      select: { id: true },
    });

    if (!article) {
      // Try to find by slug
      article = await prisma.article.findUnique({
        where: { slug: id, published: true },
        select: { id: true },
      });
    }

    if (!article) {
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404 }
      );
    }

    // Create the comment
    const comment = await prisma.comment.create({
      data: {
        content: validated.content,
        isAnonymous: validated.isAnonymous,
        articleId: article.id,
        userId: session.user.id,
      },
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

    // Map comment to hide user info if anonymous
    const mappedComment = {
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      isAnonymous: comment.isAnonymous,
      user: comment.isAnonymous
        ? { id: 'anonymous', name: 'Anonymous', image: null }
        : comment.user,
    };

    return NextResponse.json(
      { message: 'Comment posted successfully', comment: mappedComment },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating comment:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid comment data', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to post comment' },
      { status: 500 }
    );
  }
}
