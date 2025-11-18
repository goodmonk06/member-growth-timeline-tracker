import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: memberId } = await params;

    // Get all growth events for this member
    const events = await prisma.memberGrowthEvent.findMany({
      where: { memberId },
      include: {
        milestone: true,
      },
      orderBy: {
        ts: 'desc',
      },
    });

    // Get summary if it exists
    const summary = await prisma.memberGrowthSummary.findUnique({
      where: { memberId },
    });

    // Group events by category
    const eventsByCategory = events.reduce((acc, event) => {
      const category = event.milestone.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(event);
      return acc;
    }, {} as Record<string, typeof events>);

    // Calculate stats
    const stats = {
      totalEvents: events.length,
      categoryCounts: Object.entries(eventsByCategory).map(([category, categoryEvents]) => ({
        category,
        count: categoryEvents.length,
      })),
      firstEvent: events.length > 0 ? events[events.length - 1].ts : null,
      latestEvent: events.length > 0 ? events[0].ts : null,
    };

    return NextResponse.json({
      memberId,
      events,
      summary: summary || null,
      stats,
      eventsByCategory,
    });
  } catch (error) {
    console.error('Error fetching member timeline:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
