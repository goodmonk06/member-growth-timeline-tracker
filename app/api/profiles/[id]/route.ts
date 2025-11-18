import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UpdateMemberProfileSchema } from '@/lib/types';
import { withApiHandler, successResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';

export const GET = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: memberId } = await params;

  const profile = await prisma.memberProfile.findUnique({
    where: { memberId },
    include: {
      summary: true,
      goals: {
        where: {
          status: { in: ['active', 'draft'] },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 5,
      },
      pathways: {
        include: {
          pathway: true,
        },
        where: {
          status: { in: ['in_progress', 'not_started'] },
        },
        take: 5,
      },
      _count: {
        select: {
          events: true,
          goals: true,
          pathways: true,
          reactionsGiven: true,
          commentsPosted: true,
        },
      },
    },
  });

  if (!profile) {
    throw new NotFoundError('Member profile', memberId);
  }

  return successResponse(profile);
});

export const PATCH = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: memberId } = await params;
  const body = await request.json();
  const validatedData = UpdateMemberProfileSchema.parse(body);

  const profile = await prisma.memberProfile.findUnique({
    where: { memberId },
  });

  if (!profile) {
    throw new NotFoundError('Member profile', memberId);
  }

  const updated = await prisma.memberProfile.update({
    where: { memberId },
    data: {
      ...validatedData,
      lastActiveAt: new Date(),
    },
  });

  return successResponse(updated);
});
