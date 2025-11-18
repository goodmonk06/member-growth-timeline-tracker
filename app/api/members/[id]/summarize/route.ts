import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Generate AI-powered summary of member's growth timeline
 * This endpoint analyzes all events and creates/updates a MemberGrowthSummary
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: memberId } = await params;

    // Fetch all events for the member
    const events = await prisma.memberGrowthEvent.findMany({
      where: { memberId },
      include: {
        milestone: true,
      },
      orderBy: {
        ts: 'asc',
      },
    });

    if (events.length === 0) {
      return NextResponse.json(
        { error: 'No events found for this member' },
        { status: 404 }
      );
    }

    // Generate summary using template-based approach
    // In production, you could integrate OpenAI or other LLM APIs
    const summary = await generateSummary(memberId, events);

    // Upsert the summary
    const savedSummary = await prisma.memberGrowthSummary.upsert({
      where: { memberId },
      create: {
        memberId,
        summaryMarkdown: summary.markdown,
        tagsJson: JSON.stringify(summary.tags),
      },
      update: {
        summaryMarkdown: summary.markdown,
        tagsJson: JSON.stringify(summary.tags),
      },
    });

    return NextResponse.json({
      summary: savedSummary,
      eventsAnalyzed: events.length,
    });
  } catch (error) {
    console.error('Error generating summary:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function generateSummary(memberId: string, events: any[]) {
  // Group events by category
  const categoryCounts = events.reduce((acc, event) => {
    const cat = event.milestone.category;
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Extract tags based on activity
  const tags: string[] = [];
  if (categoryCounts.inner_work >= 3) tags.push('introspective');
  if (categoryCounts.skill >= 3) tags.push('learner');
  if (categoryCounts.service >= 3) tags.push('contributor');
  if (events.length >= 10) tags.push('active');
  if (events.length >= 20) tags.push('dedicated');

  // Get first and latest event dates
  const firstEvent = events[0];
  const latestEvent = events[events.length - 1];
  const timeSpan = Math.floor(
    (new Date(latestEvent.ts).getTime() - new Date(firstEvent.ts).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  // Generate markdown summary
  const markdown = `
# Growth Journey Summary

**Member ${memberId}** has recorded **${events.length} growth events** over **${timeSpan} days**.

## Journey Highlights

### By Category
${Object.entries(categoryCounts)
  .map(([cat, count]) => `- **${cat.replace('_', ' ')}**: ${count} events`)
  .join('\n')}

### Timeline
- **First milestone**: ${firstEvent.milestone.name} (${new Date(firstEvent.ts).toLocaleDateString()})
- **Latest milestone**: ${latestEvent.milestone.name} (${new Date(latestEvent.ts).toLocaleDateString()})

## Growth Pattern

${generateGrowthPattern(categoryCounts, events)}

## Recent Achievements

${events
  .slice(-3)
  .reverse()
  .map((e) => `- **${e.milestone.name}** - ${new Date(e.ts).toLocaleDateString()}`)
  .join('\n')}

---

*This summary was automatically generated from ${events.length} recorded growth events.*
`.trim();

  return {
    markdown,
    tags,
  };
}

function generateGrowthPattern(categoryCounts: Record<string, number>, events: any[]): string {
  const total = events.length;
  const dominant = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];

  if (!dominant) {
    return 'This member is just beginning their growth journey.';
  }

  const [category, count] = dominant;
  const percentage = Math.round((count / total) * 100);

  let pattern = `This member shows strong focus on **${category.replace('_', ' ')}** (${percentage}% of activities). `;

  if (category === 'inner_work') {
    pattern += 'They prioritize personal development and self-reflection.';
  } else if (category === 'skill') {
    pattern += 'They are actively building their capabilities and knowledge.';
  } else if (category === 'service') {
    pattern += 'They demonstrate commitment to serving the community.';
  } else {
    pattern += 'They engage in diverse growth activities.';
  }

  return pattern;
}
