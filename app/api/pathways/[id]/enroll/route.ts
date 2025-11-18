import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { EnrollInPathwaySchema } from '@/lib/types';
import { withApiHandler, createdResponse } from '@/lib/api-handler';
import { NotFoundError, ConflictError } from '@/lib/errors';
import { emitPathwayEnrolled } from '@/lib/events/event-bus';

export const POST = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id: pathwayId } = await params;
  const body = await request.json();
  const validatedData = EnrollInPathwaySchema.parse({
    ...body,
    pathwayId,
  });

  // Validate pathway exists
  const pathway = await prisma.growthPathway.findUnique({
    where: { id: pathwayId },
  });

  if (!pathway) {
    throw new NotFoundError('Pathway', pathwayId);
  }

  // Validate member profile exists
  const profile = await prisma.memberProfile.findUnique({
    where: { memberId: validatedData.memberId },
  });

  if (!profile) {
    throw new NotFoundError('Member profile', validatedData.memberId);
  }

  // Check if already enrolled
  const existing = await prisma.memberPathway.findUnique({
    where: {
      memberId_pathwayId: {
        memberId: validatedData.memberId,
        pathwayId,
      },
    },
  });

  if (existing) {
    throw new ConflictError('Already enrolled in this pathway');
  }

  const enrollment = await prisma.memberPathway.create({
    data: {
      memberId: validatedData.memberId,
      pathwayId,
      status: 'in_progress',
      startedAt: new Date(),
    },
    include: {
      pathway: {
        include: {
          steps: {
            include: {
              milestone: true,
            },
            orderBy: {
              orderIndex: 'asc',
            },
          },
        },
      },
    },
  });

  // Emit event
  await emitPathwayEnrolled({
    enrollmentId: enrollment.id,
    memberId: enrollment.memberId,
    pathwayId: enrollment.pathwayId,
    pathwayName: pathway.name,
  });

  return createdResponse(enrollment);
});
