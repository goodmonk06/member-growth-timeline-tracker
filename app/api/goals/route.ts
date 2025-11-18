import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateGrowthGoalSchema } from '@/lib/types';
import { withApiHandler, createdResponse, successResponse } from '@/lib/api-handler';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { emitGoalCreated } from '@/lib/events/event-bus';

export const POST = withApiHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validatedData = CreateGrowthGoalSchema.parse(body);

  // Validate target milestone exists if provided
  if (validatedData.targetMilestoneId) {
    const milestone = await prisma.growthMilestone.findUnique({
      where: { id: validatedData.targetMilestoneId },
    });

    if (!milestone) {
      throw new NotFoundError('Milestone', validatedData.targetMilestoneId);
    }
  }

  // Validate member profile exists
  const profile = await prisma.memberProfile.findUnique({
    where: { memberId: validatedData.memberId },
  });

  if (!profile) {
    throw new NotFoundError('Member profile', validatedData.memberId);
  }

  const goal = await prisma.growthGoal.create({
    data: validatedData,
    include: {
      targetMilestone: true,
    },
  });

  // Emit event
  await emitGoalCreated({
    goalId: goal.id,
    memberId: goal.memberId,
    title: goal.title,
    targetDate: goal.targetDate || undefined,
  });

  return createdResponse(goal);
});

export const GET = withApiHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const memberId = searchParams.get('memberId');
  const communityId = searchParams.get('communityId');
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '50');

  const where: any = {};
  if (memberId) where.memberId = memberId;
  if (communityId) where.communityId = communityId;
  if (status) where.status = status;

  const goals = await prisma.growthGoal.findMany({
    where,
    include: {
      targetMilestone: true,
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: [
      { status: 'asc' }, // active goals first
      { createdAt: 'desc' },
    ],
    take: limit,
  });

  return successResponse({
    goals,
    count: goals.length,
  });
});
