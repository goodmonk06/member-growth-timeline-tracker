#!/usr/bin/env tsx

/**
 * CLI Tool for Growth Tracker Administration
 *
 * Usage:
 *   npm run cli -- stats
 *   npm run cli -- list-members
 *   npm run cli -- member-stats <memberId>
 *   npm run cli -- create-milestone
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function showStats() {
  const [
    memberCount,
    milestoneCount,
    eventCount,
    goalCount,
    pathwayCount,
    reactionCount,
    commentCount,
  ] = await Promise.all([
    prisma.memberProfile.count(),
    prisma.growthMilestone.count(),
    prisma.memberGrowthEvent.count(),
    prisma.growthGoal.count(),
    prisma.growthPathway.count(),
    prisma.eventReaction.count(),
    prisma.eventComment.count(),
  ]);

  console.log('\n📊 Growth Tracker Statistics\n');
  console.log(`Members:      ${memberCount}`);
  console.log(`Milestones:   ${milestoneCount}`);
  console.log(`Events:       ${eventCount}`);
  console.log(`Goals:        ${goalCount}`);
  console.log(`Pathways:     ${pathwayCount}`);
  console.log(`Reactions:    ${reactionCount}`);
  console.log(`Comments:     ${commentCount}`);
  console.log();
}

async function listMembers() {
  const members = await prisma.memberProfile.findMany({
    select: {
      memberId: true,
      displayName: true,
      totalPoints: true,
      currentStreak: true,
      _count: {
        select: {
          events: true,
          goals: true,
        },
      },
    },
    orderBy: {
      totalPoints: 'desc',
    },
  });

  console.log('\n👥 Community Members\n');
  console.log('ID'.padEnd(15), 'Name'.padEnd(25), 'Points', 'Streak', 'Events', 'Goals');
  console.log('─'.repeat(85));

  members.forEach((member) => {
    console.log(
      member.memberId.padEnd(15),
      member.displayName.padEnd(25),
      member.totalPoints.toString().padEnd(6),
      member.currentStreak.toString().padEnd(6),
      member._count.events.toString().padEnd(6),
      member._count.goals.toString()
    );
  });
  console.log();
}

async function showMemberStats(memberId: string) {
  const profile = await prisma.memberProfile.findUnique({
    where: { memberId },
    include: {
      events: {
        include: {
          milestone: true,
        },
        orderBy: {
          ts: 'desc',
        },
        take: 5,
      },
      goals: {
        where: {
          status: { in: ['active', 'draft'] },
        },
      },
      pathways: {
        include: {
          pathway: true,
        },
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
    console.error(`❌ Member '${memberId}' not found`);
    return;
  }

  console.log(`\n📊 Stats for ${profile.displayName} (@${profile.memberId})\n`);
  console.log(`Total Points:     ${profile.totalPoints}`);
  console.log(`Current Streak:   ${profile.currentStreak} days`);
  console.log(`Longest Streak:   ${profile.longestStreak} days`);
  console.log(`Total Events:     ${profile._count.events}`);
  console.log(`Active Goals:     ${profile._count.goals}`);
  console.log(`Pathways:         ${profile._count.pathways}`);
  console.log(`Reactions Given:  ${profile._count.reactionsGiven}`);
  console.log(`Comments Posted:  ${profile._count.commentsPosted}`);

  if (profile.events.length > 0) {
    console.log(`\n🏆 Recent Events:\n`);
    profile.events.forEach((event) => {
      const date = event.ts.toLocaleDateString();
      console.log(`  ${event.milestone.iconEmoji || '⭐'} ${event.milestone.name} (${date})`);
    });
  }

  if (profile.goals.length > 0) {
    console.log(`\n🎯 Active Goals:\n`);
    profile.goals.forEach((goal) => {
      console.log(`  ${goal.title} - ${goal.progress}% complete`);
    });
  }

  console.log();
}

async function listPathways() {
  const pathways = await prisma.growthPathway.findMany({
    where: {
      isPublished: true,
    },
    include: {
      _count: {
        select: {
          steps: true,
          enrollments: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  console.log('\n🗺️  Published Pathways\n');
  console.log('Name'.padEnd(35), 'Category'.padEnd(15), 'Steps', 'Enrolled');
  console.log('─'.repeat(70));

  pathways.forEach((pathway) => {
    console.log(
      pathway.name.padEnd(35),
      pathway.category.padEnd(15),
      pathway._count.steps.toString().padEnd(5),
      pathway._count.enrollments.toString()
    );
  });
  console.log();
}

async function listMilestones() {
  const milestones = await prisma.growthMilestone.findMany({
    include: {
      _count: {
        select: {
          events: true,
        },
      },
    },
    orderBy: {
      category: 'asc',
    },
  });

  console.log('\n🏆 Community Milestones\n');
  console.log('Name'.padEnd(35), 'Category'.padEnd(15), 'Points', 'Achieved');
  console.log('─'.repeat(75));

  milestones.forEach((milestone) => {
    const icon = milestone.iconEmoji || '⭐';
    console.log(
      `${icon} ${milestone.name}`.padEnd(35),
      milestone.category.padEnd(15),
      milestone.pointValue.toString().padEnd(6),
      milestone._count.events.toString()
    );
  });
  console.log();
}

async function main() {
  const command = process.argv[2];
  const args = process.argv.slice(3);

  try {
    switch (command) {
      case 'stats':
        await showStats();
        break;

      case 'list-members':
      case 'members':
        await listMembers();
        break;

      case 'member-stats':
      case 'member':
        if (!args[0]) {
          console.error('❌ Please provide a member ID');
          console.log('Usage: npm run cli -- member-stats <memberId>');
          process.exit(1);
        }
        await showMemberStats(args[0]);
        break;

      case 'list-pathways':
      case 'pathways':
        await listPathways();
        break;

      case 'list-milestones':
      case 'milestones':
        await listMilestones();
        break;

      case 'help':
      case '--help':
      case '-h':
      default:
        console.log('\n🛠️  Growth Tracker CLI\n');
        console.log('Usage: npm run cli -- <command> [options]\n');
        console.log('Commands:');
        console.log('  stats                    Show overall statistics');
        console.log('  list-members             List all community members');
        console.log('  member-stats <id>        Show detailed stats for a member');
        console.log('  list-pathways            List all published pathways');
        console.log('  list-milestones          List all milestones');
        console.log('  help                     Show this help message');
        console.log();
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
