import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateGrowthPathwaySchema } from '@/lib/types';
import { withApiHandler, createdResponse, successResponse } from '@/lib/api-handler';
import { ConflictError } from '@/lib/errors';

export const POST = withApiHandler(async (request: NextRequest) => {
  const body = await request.json();
  const validatedData = CreateGrowthPathwaySchema.parse(body);

  // Check for duplicate key
  const existing = await prisma.growthPathway.findUnique({
    where: {
      communityId_key: {
        communityId: validatedData.communityId,
        key: validatedData.key,
      },
    },
  });

  if (existing) {
    throw new ConflictError(
      `Pathway with key '${validatedData.key}' already exists in this community`
    );
  }

  const pathway = await prisma.growthPathway.create({
    data: validatedData,
  });

  return createdResponse(pathway);
});

export const GET = withApiHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const communityId = searchParams.get('communityId');
  const category = searchParams.get('category');
  const isPublished = searchParams.get('isPublished');
  const limit = parseInt(searchParams.get('limit') || '50');

  const where: any = {};
  if (communityId) where.communityId = communityId;
  if (category) where.category = category;
  if (isPublished !== null) where.isPublished = isPublished === 'true';

  const pathways = await prisma.growthPathway.findMany({
    where,
    include: {
      steps: {
        include: {
          milestone: true,
        },
        orderBy: {
          orderIndex: 'asc',
        },
      },
      _count: {
        select: {
          enrollments: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit,
  });

  return successResponse({
    pathways,
    count: pathways.length,
  });
});
