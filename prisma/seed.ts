import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.memberGrowthEvent.deleteMany();
  await prisma.memberGrowthSummary.deleteMany();
  await prisma.growthMilestone.deleteMany();

  console.log('✨ Cleared existing data');

  // Create community milestones
  const milestones = await Promise.all([
    // Inner Work milestones
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_meditation',
        name: 'First Meditation Session',
        descriptionMarkdown:
          'Completed your first meditation session. This marks the beginning of your inner work journey.',
        category: 'inner_work',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'meditation_10h',
        name: '10 Hours of Meditation',
        descriptionMarkdown:
          'Accumulated 10 hours of meditation practice. Your dedication to inner work is showing!',
        category: 'inner_work',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'shadow_work',
        name: 'Shadow Work Completion',
        descriptionMarkdown:
          'Completed a shadow work exercise. Facing your inner darkness takes courage.',
        category: 'inner_work',
      },
    }),

    // Skill milestones
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_course',
        name: 'First Course Completed',
        descriptionMarkdown:
          'Finished your first learning course. Knowledge is power!',
        category: 'skill',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'code_contribution',
        name: 'First Code Contribution',
        descriptionMarkdown:
          'Made your first code contribution to a project. Building in public!',
        category: 'skill',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'skill_mastery',
        name: 'Skill Mastery Achievement',
        descriptionMarkdown:
          'Achieved mastery level in a specific skill through consistent practice and application.',
        category: 'skill',
      },
    }),

    // Service milestones
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_help',
        name: 'Helped First Member',
        descriptionMarkdown:
          'Provided help to another community member. Service begins with one person.',
        category: 'service',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'mentor_role',
        name: 'Became a Mentor',
        descriptionMarkdown:
          'Took on a formal mentorship role. Giving back to the community.',
        category: 'service',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'quest_leader',
        name: 'Led First Quest',
        descriptionMarkdown:
          'Led a quest for other members. Leadership through service.',
        category: 'service',
      },
    }),

    // Other milestones
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_checkin',
        name: 'First Check-in',
        descriptionMarkdown: 'Completed your first community check-in. Welcome!',
        category: 'other',
      },
    }),
  ]);

  console.log(`✨ Created ${milestones.length} milestones`);

  // Create demo member events
  const demoMemberId = 'demo';
  const now = new Date();

  const events = await Promise.all([
    // Starting 90 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[9].id, // first_checkin
        ts: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Excited to start this journey!',
      },
    }),

    // 85 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[0].id, // first_meditation
        ts: new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Started with a simple 5-minute session. Felt peaceful.',
      },
    }),

    // 75 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[3].id, // first_course
        ts: new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000),
        notesMarkdown:
          'Completed "Introduction to Mindfulness" course. 8 hours of video content.',
        evidenceRefJson: JSON.stringify([
          {
            type: 'quest',
            id: 'quest_001',
            title: 'Mindfulness Foundations',
            url: 'https://example.com/quests/001',
          },
        ]),
      },
    }),

    // 60 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[6].id, // first_help
        ts: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Helped a new member understand the community rituals.',
      },
    }),

    // 45 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[1].id, // meditation_10h
        ts: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
        notesMarkdown:
          'Reached 10 hours! Consistency is key. Now meditating 20 minutes daily.',
      },
    }),

    // 30 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[4].id, // code_contribution
        ts: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Contributed a bug fix to the community dashboard.',
        evidenceRefJson: JSON.stringify([
          {
            type: 'artifact',
            id: 'pr_123',
            title: 'Fix dashboard rendering bug',
            url: 'https://github.com/example/repo/pull/123',
          },
        ]),
      },
    }),

    // 20 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[2].id, // shadow_work
        ts: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        notesMarkdown:
          'Completed shadow work exercise on limiting beliefs. Challenging but transformative.',
      },
    }),

    // 10 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[7].id, // mentor_role
        ts: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Officially became a mentor for new members!',
      },
    }),

    // 5 days ago
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[8].id, // quest_leader
        ts: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        notesMarkdown:
          'Led my first quest: "Introduction to Inner Work". 5 members participated.',
        evidenceRefJson: JSON.stringify([
          {
            type: 'quest',
            id: 'quest_002',
            title: 'Introduction to Inner Work',
            url: 'https://example.com/quests/002',
          },
        ]),
      },
    }),

    // Today
    prisma.memberGrowthEvent.create({
      data: {
        memberId: demoMemberId,
        milestoneId: milestones[5].id, // skill_mastery
        ts: now,
        notesMarkdown:
          'Achieved mastery in TypeScript and React. Built 3 production apps.',
        evidenceRefJson: JSON.stringify([
          {
            type: 'artifact',
            id: 'portfolio',
            title: 'Portfolio Website',
            url: 'https://example.com/portfolio',
          },
        ]),
      },
    }),
  ]);

  console.log(`✨ Created ${events.length} events for demo member`);

  // Create a summary for the demo member
  const summary = await prisma.memberGrowthSummary.create({
    data: {
      memberId: demoMemberId,
      summaryMarkdown: `# Growth Journey Summary

This member has shown remarkable dedication to personal development over the past 90 days. Starting with simple meditation practices, they've evolved into a skilled contributor and mentor within the community.

## Key Achievements
- Developed a consistent meditation practice (10+ hours)
- Completed foundational learning courses
- Made technical contributions to community projects
- Stepped into leadership through mentoring and quest leading

## Growth Pattern
The journey shows a balanced approach across inner work, skill development, and service to others. This member exemplifies holistic growth.`,
      tagsJson: JSON.stringify(['dedicated', 'mentor', 'contributor', 'learner']),
    },
  });

  console.log('✨ Created summary for demo member');

  console.log('\n🎉 Seed completed successfully!');
  console.log(`\n📊 Summary:`);
  console.log(`   - ${milestones.length} milestones`);
  console.log(`   - ${events.length} events`);
  console.log(`   - 1 member summary`);
  console.log(`\n🔗 View the demo: http://localhost:3000/members/demo/growth`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
