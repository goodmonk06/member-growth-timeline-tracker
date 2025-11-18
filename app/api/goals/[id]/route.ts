import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UpdateGrowthGoalSchema } from '@/lib/types';
import { withApiHandler, successResponse, noContentResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';
import { emitGoalCompleted } from '@/lib/events/event-bus';

export const GET = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;

  const goal = await prisma.growthGoal.findUnique({
    where: { id },
    include: {
      targetMilestone: true,
      profile: {
        select: {
          displayName: true,
          avatarUrl: true,
          communityId: true,
        },
      },
    },
  });

  if (!goal) {
    throw new NotFoundError('Goal', id);
  }

  return successResponse(goal);
});

export const PATCH = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const body = await request.json();
  const validatedData = UpdateGrowthGoalSchema.parse(body);

  // Check goal exists
  const existingGoal = await prisma.growthGoal.findUnique({
    where: { id },
  });

  if (!existingGoal) {
    throw new NotFoundError('Goal', id);
  }

  // Validate target milestone if changing
  if (validatedData.targetMilestoneId) {
    const milestone = await prisma.growthMilestone.findUnique({
      where: { id: validatedData.targetMilestoneId },
    });

    if (!milestone) {
      throw new NotFoundError('Milestone', validatedData.targetMilestoneId);
    }
  }

  // Check if goal is being completed
  const wasCompleted = existingGoal.status === 'completed';
  const isNowCompleted = validatedData.status === 'completed';

  const updateData: any = { ...validatedData };

  if (isNowCompleted && !wasCompleted) {
    updateData.completedAt = new Date();
  }

  const updatedGoal = await prisma.growthGoal.update({
    where: { id },
    data: updateData,
    include: {
      targetMilestone: true,
    },
  });

  // Emit completion event if goal was just completed
  if (isNowCompleted && !wasCompleted) {
    await emitGoalCompleted({
      goalId: updatedGoal.id,
      memberId: updatedGoal.memberId,
      title: updatedGoal.title,
      createdAt: updatedGoal.createdAt,
      completedAt: updatedGoal.completedAt!,
    });
  }

  return successResponse(updatedGoal);
});

export const DELETE = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;

  const goal = await prisma.growthGoal.findUnique({
    where: { id },
  });

  if (!goal) {
    throw new NotFoundError('Goal', id);
  }

  await prisma.growthGoal.delete({
    where: { id },
  });

  return noContentResponse();
});
