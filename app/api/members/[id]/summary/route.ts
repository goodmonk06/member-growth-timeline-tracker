import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UpdateGrowthSummarySchema } from '@/lib/types';
import { ZodError } from 'zod';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: memberId } = await params;

    const summary = await prisma.memberGrowthSummary.findUnique({
      where: { memberId },
    });

    if (!summary) {
      return NextResponse.json(
        { error: 'Summary not found for this member' },
        { status: 404 }
      );
    }

    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error fetching member summary:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: memberId } = await params;
    const body = await request.json();

    const validatedData = UpdateGrowthSummarySchema.parse({
      ...body,
      memberId,
    });

    // Validate tags JSON if provided
    if (validatedData.tagsJson) {
      try {
        const tags = JSON.parse(validatedData.tagsJson);
        if (!Array.isArray(tags)) {
          return NextResponse.json(
            { error: 'tagsJson must be a JSON array' },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'Invalid tagsJson: must be valid JSON array' },
          { status: 400 }
        );
      }
    }

    // Upsert the summary
    const summary = await prisma.memberGrowthSummary.upsert({
      where: { memberId },
      create: {
        memberId: validatedData.memberId,
        summaryMarkdown: validatedData.summaryMarkdown,
        tagsJson: validatedData.tagsJson,
      },
      update: {
        summaryMarkdown: validatedData.summaryMarkdown,
        tagsJson: validatedData.tagsJson,
      },
    });

    return NextResponse.json(summary);
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating member summary:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
