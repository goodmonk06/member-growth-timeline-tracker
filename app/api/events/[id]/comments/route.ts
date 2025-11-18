import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateEventCommentSchema } from '@/lib/types';
import { withApiHandler, createdResponse, successResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { emitEventCommented } from '@/lib/events/event-bus';

export const POST = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: eventId } = await params;
  const body = await request.json();
  const validatedData = CreateEventCommentSchema.parse({
    ...body,
    eventId,
  });

  // Validate event exists
  const event = await prisma.memberGrowthEvent.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new NotFoundError('Event', eventId);
  }

  // Validate parent comment if provided
  if (validatedData.parentId) {
    const parent = await prisma.eventComment.findUnique({
      where: { id: validatedData.parentId },
    });

    if (!parent || parent.eventId !== eventId) {
      throw new NotFoundError('Parent comment');
    }
  }

  // Get member profile for name
  const profile = await prisma.memberProfile.findUnique({
    where: { memberId: validatedData.memberId },
  });

  const comment = await prisma.eventComment.create({
    data: validatedData,
    include: {
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
        },
      },
      parent: {
        select: {
          id: true,
          contentMarkdown: true,
        },
      },
    },
  });

  // Emit event
  const contentPreview = validatedData.contentMarkdown.substring(0, 100);
  await emitEventCommented({
    commentId: comment.id,
    eventId,
    memberId: validatedData.memberId,
    memberName: profile?.displayName || `Member ${validatedData.memberId}`,
    contentPreview,
    eventOwnerId: event.memberId,
    parentCommentId: validatedData.parentId,
  });

  return createdResponse(comment);
});

export const GET = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: eventId } = await params;

  // Get top-level comments with their replies
  const comments = await prisma.eventComment.findMany({
    where: {
      eventId,
      parentId: null, // Only top-level comments
    },
    include: {
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
        },
      },
      replies: {
        include: {
          profile: {
            select: {
              displayName: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return successResponse({
    comments,
    count: comments.length,
  });
});
