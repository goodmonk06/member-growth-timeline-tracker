import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateEventReactionSchema } from '@/lib/types';
import { withApiHandler, createdResponse, successResponse, noContentResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { emitEventReacted } from '@/lib/events/event-bus';

export const POST = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: eventId } = await params;
  const body = await request.json();
  const validatedData = CreateEventReactionSchema.parse({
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

  // Check if reaction already exists - if so, just return it
  const existing = await prisma.eventReaction.findUnique({
    where: {
      eventId_memberId_emoji: {
        eventId,
        memberId: validatedData.memberId,
        emoji: validatedData.emoji,
      },
    },
  });

  if (existing) {
    return successResponse(existing);
  }

  const reaction = await prisma.eventReaction.create({
    data: {
      eventId,
      memberId: validatedData.memberId,
      emoji: validatedData.emoji,
    },
  });

  // Emit event
  await emitEventReacted({
    reactionId: reaction.id,
    eventId,
    memberId: validatedData.memberId,
    emoji: validatedData.emoji,
    eventOwnerId: event.memberId,
  });

  return createdResponse(reaction);
});

export const GET = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: eventId } = await params;

  const reactions = await prisma.eventReaction.findMany({
    where: { eventId },
    include: {
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Group by emoji
  const grouped = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = {
        emoji: reaction.emoji,
        count: 0,
        members: [],
      };
    }
    acc[reaction.emoji].count++;
    acc[reaction.emoji].members.push({
      memberId: reaction.memberId,
      displayName: reaction.profile.displayName,
      avatarUrl: reaction.profile.avatarUrl,
    });
    return acc;
  }, {} as Record<string, any>);

  return successResponse({
    reactions: Object.values(grouped),
    total: reactions.length,
  });
});

export const DELETE = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: eventId } = await params;
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get('memberId');
  const emoji = searchParams.get('emoji');

  if (!memberId || !emoji) {
    throw new Error('memberId and emoji are required');
  }

  const reaction = await prisma.eventReaction.findUnique({
    where: {
      eventId_memberId_emoji: {
        eventId,
        memberId,
        emoji,
      },
    },
  });

  if (!reaction) {
    throw new NotFoundError('Reaction');
  }

  await prisma.eventReaction.delete({
    where: {
      id: reaction.id,
    },
  });

  return noContentResponse();
});
