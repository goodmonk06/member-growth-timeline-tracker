import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateGrowthEventSchema } from '@/lib/types';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = CreateGrowthEventSchema.parse(body);

    // Validate that milestone exists
    const milestone = await prisma.growthMilestone.findUnique({
      where: { id: validatedData.milestoneId },
    });

    if (!milestone) {
      return NextResponse.json(
        { error: 'Milestone not found' },
        { status: 404 }
      );
    }

    // Validate evidence JSON if provided
    if (validatedData.evidenceRefJson) {
      try {
        JSON.parse(validatedData.evidenceRefJson);
      } catch {
        return NextResponse.json(
          { error: 'Invalid evidenceRefJson: must be valid JSON' },
          { status: 400 }
        );
      }
    }

    const event = await prisma.memberGrowthEvent.create({
      data: {
        memberId: validatedData.memberId,
        milestoneId: validatedData.milestoneId,
        ts: validatedData.ts,
        notesMarkdown: validatedData.notesMarkdown,
        evidenceRefJson: validatedData.evidenceRefJson,
      },
      include: {
        milestone: true,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating growth event:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const limit = searchParams.get('limit')
      ? parseInt(searchParams.get('limit')!)
      : 100;

    const where = memberId ? { memberId } : {};

    const events = await prisma.memberGrowthEvent.findMany({
      where,
      include: {
        milestone: true,
      },
      orderBy: {
        ts: 'desc',
      },
      take: limit,
    });

    return NextResponse.json({ events, count: events.length });
  } catch (error) {
    console.error('Error fetching growth events:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
