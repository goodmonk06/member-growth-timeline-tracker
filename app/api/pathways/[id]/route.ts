import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withApiHandler, successResponse, noContentResponse } from '@/lib/api-handler';
import { NotFoundError } from '@/lib/errors';

export const GET = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;

  const pathway = await prisma.growthPathway.findUnique({
    where: { id },
    include: {
      steps: {
        include: {
          milestone: true,
        },
        orderBy: {
          orderIndex: 'asc',
        },
      },
      enrollments: {
        include: {
          profile: {
            select: {
              displayName: true,
              avatarUrl: true,
            },
          },
        },
        take: 10, // Recent enrollments
        orderBy: {
          createdAt: 'desc',
        },
      },
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
  });

  if (!pathway) {
    throw new NotFoundError('Pathway', id);
  }

  return successResponse(pathway);
});

export const PATCH = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const body = await request.json();

  const pathway = await prisma.growthPathway.findUnique({
    where: { id },
  });

  if (!pathway) {
    throw new NotFoundError('Pathway', id);
  }

  const updated = await prisma.growthPathway.update({
    where: { id },
    data: body,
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
  });

  return successResponse(updated);
});

export const DELETE = withApiHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;

  const pathway = await prisma.growthPathway.findUnique({
    where: { id },
  });

  if (!pathway) {
    throw new NotFoundError('Pathway', id);
  }

  await prisma.growthPathway.delete({
    where: { id },
  });

  return noContentResponse();
});
