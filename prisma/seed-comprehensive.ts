import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seed...');

  // Clear existing data in correct order
  await prisma.eventComment.deleteMany();
  await prisma.eventReaction.deleteMany();
  await prisma.pathwayMilestone.deleteMany();
  await prisma.memberPathway.deleteMany();
  await prisma.growthPathway.deleteMany();
  await prisma.growthStreak.deleteMany();
  await prisma.growthGoal.deleteMany();
  await prisma.memberGrowthEvent.deleteMany();
  await prisma.memberGrowthSummary.deleteMany();
  await prisma.memberProfile.deleteMany();
  await prisma.growthMilestone.deleteMany();

  console.log('✨ Cleared existing data');

  // Create comprehensive milestones
  const milestones = await createMilestones();
  console.log(`✨ Created ${milestones.length} milestones`);

  // Create member profiles
  const profiles = await createMemberProfiles();
  console.log(`✨ Created ${profiles.length} member profiles`);

  // Create growth events
  const events = await createGrowthEvents(profiles, milestones);
  console.log(`✨ Created ${events.length} growth events`);

  // Create goals
  const goals = await createGoals(profiles, milestones);
  console.log(`✨ Created ${goals.length} goals`);

  // Create pathways
  const pathways = await createPathways(milestones);
  console.log(`✨ Created ${pathways.length} pathways`);

  // Create pathway enrollments
  const enrollments = await createPathwayEnrollments(profiles, pathways);
  console.log(`✨ Created ${enrollments.length} pathway enrollments`);

  // Create reactions
  const reactions = await createReactions(profiles, events);
  console.log(`✨ Created ${reactions.length} reactions`);

  // Create comments
  const comments = await createComments(profiles, events);
  console.log(`✨ Created ${comments.length} comments`);

  // Create summaries
  const summaries = await createSummaries(profiles);
  console.log(`✨ Created ${summaries.length} summaries`);

  // Create streaks
  const streaks = await createStreaks(profiles);
  console.log(`✨ Created ${streaks.length} streaks`);

  console.log('\n🎉 Comprehensive seed completed successfully!');
  console.log(`\n📊 Summary:`);
  console.log(`   - ${milestones.length} milestones`);
  console.log(`   - ${profiles.length} member profiles`);
  console.log(`   - ${events.length} growth events`);
  console.log(`   - ${goals.length} goals`);
  console.log(`   - ${pathways.length} pathways`);
  console.log(`   - ${enrollments.length} pathway enrollments`);
  console.log(`   - ${reactions.length} reactions`);
  console.log(`   - ${comments.length} comments`);
  console.log(`   - ${summaries.length} summaries`);
  console.log(`   - ${streaks.length} streaks`);
  console.log(`\n🔗 View demos:`);
  console.log(`   - Member 'alice' timeline: http://localhost:3000/members/alice/growth`);
  console.log(`   - Member 'bob' timeline: http://localhost:3000/members/bob/growth`);
  console.log(`   - Member 'carol' timeline: http://localhost:3000/members/carol/growth`);
}

async function createMilestones() {
  return Promise.all([
    // Inner Work
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_meditation',
        name: 'First Meditation',
        descriptionMarkdown: 'Completed first meditation session',
        category: 'inner_work',
        pointValue: 10,
        iconEmoji: '🧘',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'meditation_10h',
        name: '10 Hours Meditation',
        descriptionMarkdown: 'Accumulated 10 hours of meditation practice',
        category: 'inner_work',
        pointValue: 50,
        iconEmoji: '🧘‍♂️',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'shadow_work',
        name: 'Shadow Work',
        descriptionMarkdown: 'Completed shadow work exercise',
        category: 'inner_work',
        pointValue: 30,
        iconEmoji: '🌑',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'journaling_30days',
        name: '30 Days of Journaling',
        descriptionMarkdown: 'Maintained daily journaling for 30 consecutive days',
        category: 'inner_work',
        pointValue: 40,
        iconEmoji: '📔',
      },
    }),

    // Skills
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_course',
        name: 'First Course Complete',
        descriptionMarkdown: 'Finished first learning course',
        category: 'skill',
        pointValue: 20,
        iconEmoji: '📚',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'code_contribution',
        name: 'Code Contribution',
        descriptionMarkdown: 'Made first code contribution',
        category: 'skill',
        pointValue: 25,
        iconEmoji: '💻',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'skill_mastery',
        name: 'Skill Mastery',
        descriptionMarkdown: 'Achieved mastery in a specific skill',
        category: 'skill',
        pointValue: 100,
        iconEmoji: '🏆',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'certification',
        name: 'Certification Earned',
        descriptionMarkdown: 'Earned professional certification',
        category: 'skill',
        pointValue: 75,
        iconEmoji: '🎓',
      },
    }),

    // Service
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_help',
        name: 'First Help',
        descriptionMarkdown: 'Helped first community member',
        category: 'service',
        pointValue: 15,
        iconEmoji: '🤝',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'mentor_role',
        name: 'Mentor',
        descriptionMarkdown: 'Became a mentor',
        category: 'service',
        pointValue: 50,
        iconEmoji: '👨‍🏫',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'quest_leader',
        name: 'Quest Leader',
        descriptionMarkdown: 'Led first community quest',
        category: 'service',
        pointValue: 60,
        iconEmoji: '🗺️',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'volunteer_100h',
        name: '100 Hours Service',
        descriptionMarkdown: 'Contributed 100 hours of volunteer service',
        category: 'service',
        pointValue: 150,
        iconEmoji: '❤️',
      },
    }),

    // Other
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'first_checkin',
        name: 'First Check-in',
        descriptionMarkdown: 'Completed first community check-in',
        category: 'other',
        pointValue: 5,
        iconEmoji: '✅',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'profile_complete',
        name: 'Profile Complete',
        descriptionMarkdown: 'Completed full member profile',
        category: 'other',
        pointValue: 10,
        iconEmoji: '👤',
      },
    }),
    prisma.growthMilestone.create({
      data: {
        communityId: 'demo-community',
        key: 'community_anniversary',
        name: '1 Year Anniversary',
        descriptionMarkdown: 'Celebrated one year in the community',
        category: 'other',
        pointValue: 100,
        iconEmoji: '🎂',
      },
    }),
  ]);
}

async function createMemberProfiles() {
  const now = new Date();
  return Promise.all([
    prisma.memberProfile.create({
      data: {
        memberId: 'alice',
        communityId: 'demo-community',
        displayName: 'Alice Chen',
        bio: 'Software engineer passionate about personal growth and meditation. On a journey to combine technical skills with inner wisdom.',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        timezone: 'America/Los_Angeles',
        totalPoints: 450,
        currentStreak: 15,
        longestStreak: 30,
        joinedAt: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000), // 180 days ago
      },
    }),
    prisma.memberProfile.create({
      data: {
        memberId: 'bob',
        communityId: 'demo-community',
        displayName: 'Bob Martinez',
        bio: 'Community builder and mentor. Loves helping others discover their potential through structured pathways.',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
        timezone: 'America/New_York',
        totalPoints: 680,
        currentStreak: 45,
        longestStreak: 45,
        joinedAt: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
      },
    }),
    prisma.memberProfile.create({
      data: {
        memberId: 'carol',
        communityId: 'demo-community',
        displayName: 'Carol Nakamura',
        bio: 'Designer and creative thinker. Exploring the intersection of art, technology, and human consciousness.',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol',
        timezone: 'Asia/Tokyo',
        totalPoints: 320,
        currentStreak: 7,
        longestStreak: 21,
        joinedAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
      },
    }),
    prisma.memberProfile.create({
      data: {
        memberId: 'david',
        communityId: 'demo-community',
        displayName: 'David O\'Brien',
        bio: 'Writer and philosopher. Documenting the journey of self-discovery one word at a time.',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
        timezone: 'Europe/Dublin',
        totalPoints: 180,
        currentStreak: 3,
        longestStreak: 14,
        joinedAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
      },
    }),
    prisma.memberProfile.create({
      data: {
        memberId: 'emma',
        communityId: 'demo-community',
        displayName: 'Emma Thompson',
        bio: 'Lifelong learner exploring consciousness, technology, and community. Always curious, always growing.',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
        timezone: 'Europe/London',
        totalPoints: 520,
        currentStreak: 21,
        longestStreak: 35,
        joinedAt: new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000), // 120 days ago
      },
    }),
  ]);
}

async function createGrowthEvents(profiles: any[], milestones: any[]) {
  const now = new Date();
  const events = [];

  // Alice's journey - consistent meditation practice
  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'alice',
        milestoneId: milestones[0].id, // first_meditation
        ts: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Started with 5 minutes. Felt peaceful and centered.',
        pointsEarned: 10,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'alice',
        milestoneId: milestones[1].id, // meditation_10h
        ts: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Reached 10 hours! Consistency is key.',
        pointsEarned: 50,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'alice',
        milestoneId: milestones[4].id, // first_course
        ts: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Completed "Introduction to Mindfulness" - 8 hours of content',
        evidenceRefJson: JSON.stringify([
          { type: 'quest', id: 'q1', title: 'Mindfulness Foundations', url: '/quests/1' },
        ]),
        pointsEarned: 20,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'alice',
        milestoneId: milestones[5].id, // code_contribution
        ts: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'First PR merged! Fixed a bug in the growth tracker.',
        evidenceRefJson: JSON.stringify([
          { type: 'artifact', id: 'pr123', title: 'Fix timeline bug', url: '/pr/123' },
        ]),
        pointsEarned: 25,
      },
    })
  );

  // Bob's journey - mentor and leader
  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'bob',
        milestoneId: milestones[8].id, // first_help
        ts: new Date(now.getTime() - 300 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Helped a new member understand community rituals.',
        pointsEarned: 15,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'bob',
        milestoneId: milestones[9].id, // mentor_role
        ts: new Date(now.getTime() - 200 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Officially became a mentor for new members!',
        pointsEarned: 50,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'bob',
        milestoneId: milestones[10].id, // quest_leader
        ts: new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Led "Introduction to Inner Work" quest - 8 participants',
        evidenceRefJson: JSON.stringify([
          { type: 'quest', id: 'q2', title: 'Intro to Inner Work', url: '/quests/2' },
        ]),
        pointsEarned: 60,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'bob',
        milestoneId: milestones[11].id, // volunteer_100h
        ts: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Reached 100 hours of volunteer mentoring!',
        pointsEarned: 150,
      },
    })
  );

  // Carol's journey - creative explorer
  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'carol',
        milestoneId: milestones[12].id, // first_checkin
        ts: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Hello community! Excited to start this journey.',
        pointsEarned: 5,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'carol',
        milestoneId: milestones[0].id, // first_meditation
        ts: new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Tried meditation for the first time. It was challenging but rewarding.',
        pointsEarned: 10,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'carol',
        milestoneId: milestones[3].id, // journaling_30days
        ts: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        notesMarkdown: '30 days of journaling complete! Writing has become my daily practice.',
        pointsEarned: 40,
      },
    })
  );

  // Add more events for Emma and David
  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'emma',
        milestoneId: milestones[6].id, // skill_mastery
        ts: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Achieved mastery in TypeScript and React!',
        pointsEarned: 100,
      },
    })
  );

  events.push(
    await prisma.memberGrowthEvent.create({
      data: {
        memberId: 'david',
        milestoneId: milestones[2].id, // shadow_work
        ts: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        notesMarkdown: 'Completed shadow work exercise on limiting beliefs. Transformative experience.',
        pointsEarned: 30,
      },
    })
  );

  return events;
}

async function createGoals(profiles: any[], milestones: any[]) {
  const now = new Date();
  return Promise.all([
    prisma.growthGoal.create({
      data: {
        memberId: 'alice',
        communityId: 'demo-community',
        title: 'Meditate 30 minutes daily for 3 months',
        descriptionMarkdown: 'Building a strong meditation habit',
        targetMilestoneId: milestones[1].id,
        targetDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
        status: 'active',
        progress: 65,
      },
    }),
    prisma.growthGoal.create({
      data: {
        memberId: 'alice',
        communityId: 'demo-community',
        title: 'Contribute to 5 open source projects',
        descriptionMarkdown: 'Expand my coding skills through contribution',
        status: 'active',
        progress: 20,
      },
    }),
    prisma.growthGoal.create({
      data: {
        memberId: 'bob',
        communityId: 'demo-community',
        title: 'Mentor 10 new members to completion',
        descriptionMarkdown: 'Help new members complete their first pathway',
        targetDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
        status: 'active',
        progress: 70,
      },
    }),
    prisma.growthGoal.create({
      data: {
        memberId: 'carol',
        communityId: 'demo-community',
        title: 'Complete beginner meditation pathway',
        descriptionMarkdown: 'Learn foundational meditation techniques',
        targetDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        status: 'active',
        progress: 50,
      },
    }),
    prisma.growthGoal.create({
      data: {
        memberId: 'emma',
        communityId: 'demo-community',
        title: 'Write a book on consciousness',
        descriptionMarkdown: 'Document my journey and insights',
        targetDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
        status: 'draft',
        progress: 10,
      },
    }),
  ]);
}

async function createPathways(milestones: any[]) {
  const pathway1 = await prisma.growthPathway.create({
    data: {
      communityId: 'demo-community',
      key: 'beginner_meditation',
      name: 'Beginner Meditation Journey',
      descriptionMarkdown: 'Start your meditation practice from scratch. This pathway guides you through your first steps into inner work.',
      category: 'inner_work',
      estimatedDays: 30,
      iconEmoji: '🧘',
      isPublished: true,
    },
  });

  await prisma.pathwayMilestone.createMany({
    data: [
      { pathwayId: pathway1.id, milestoneId: milestones[0].id, orderIndex: 0 },
      { pathwayId: pathway1.id, milestoneId: milestones[1].id, orderIndex: 1 },
      { pathwayId: pathway1.id, milestoneId: milestones[2].id, orderIndex: 2, isOptional: true },
    ],
  });

  const pathway2 = await prisma.growthPathway.create({
    data: {
      communityId: 'demo-community',
      key: 'code_contributor',
      name: 'Code Contributor Path',
      descriptionMarkdown: 'Become an active code contributor. Learn, build, and share your skills.',
      category: 'skill',
      estimatedDays: 60,
      iconEmoji: '💻',
      isPublished: true,
    },
  });

  await prisma.pathwayMilestone.createMany({
    data: [
      { pathwayId: pathway2.id, milestoneId: milestones[4].id, orderIndex: 0 },
      { pathwayId: pathway2.id, milestoneId: milestones[5].id, orderIndex: 1 },
      { pathwayId: pathway2.id, milestoneId: milestones[6].id, orderIndex: 2 },
    ],
  });

  const pathway3 = await prisma.growthPathway.create({
    data: {
      communityId: 'demo-community',
      key: 'community_mentor',
      name: 'Community Mentor Path',
      descriptionMarkdown: 'Step into leadership by mentoring others. Give back to the community.',
      category: 'service',
      estimatedDays: 90,
      iconEmoji: '👨‍🏫',
      isPublished: true,
    },
  });

  await prisma.pathwayMilestone.createMany({
    data: [
      { pathwayId: pathway3.id, milestoneId: milestones[8].id, orderIndex: 0 },
      { pathwayId: pathway3.id, milestoneId: milestones[9].id, orderIndex: 1 },
      { pathwayId: pathway3.id, milestoneId: milestones[10].id, orderIndex: 2 },
    ],
  });

  return [pathway1, pathway2, pathway3];
}

async function createPathwayEnrollments(profiles: any[], pathways: any[]) {
  const now = new Date();
  return Promise.all([
    prisma.memberPathway.create({
      data: {
        memberId: 'alice',
        pathwayId: pathways[0].id, // beginner_meditation
        status: 'in_progress',
        progress: 66,
        startedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.memberPathway.create({
      data: {
        memberId: 'carol',
        pathwayId: pathways[0].id, // beginner_meditation
        status: 'in_progress',
        progress: 33,
        startedAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.memberPathway.create({
      data: {
        memberId: 'bob',
        pathwayId: pathways[2].id, // community_mentor
        status: 'completed',
        progress: 100,
        startedAt: new Date(now.getTime() - 200 * 24 * 60 * 60 * 1000),
        completedAt: new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.memberPathway.create({
      data: {
        memberId: 'emma',
        pathwayId: pathways[1].id, // code_contributor
        status: 'in_progress',
        progress: 50,
        startedAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);
}

async function createReactions(profiles: any[], events: any[]) {
  return Promise.all([
    prisma.eventReaction.create({
      data: {
        eventId: events[0].id,
        memberId: 'bob',
        emoji: '🎉',
      },
    }),
    prisma.eventReaction.create({
      data: {
        eventId: events[0].id,
        memberId: 'carol',
        emoji: '💪',
      },
    }),
    prisma.eventReaction.create({
      data: {
        eventId: events[1].id,
        memberId: 'emma',
        emoji: '👏',
      },
    }),
    prisma.eventReaction.create({
      data: {
        eventId: events[2].id,
        memberId: 'bob',
        emoji: '🚀',
      },
    }),
    prisma.eventReaction.create({
      data: {
        eventId: events[4].id,
        memberId: 'alice',
        emoji: '❤️',
      },
    }),
  ]);
}

async function createComments(profiles: any[], events: any[]) {
  const comment1 = await prisma.eventComment.create({
    data: {
      eventId: events[0].id,
      memberId: 'bob',
      contentMarkdown: 'Welcome to the meditation journey! Keep it up!',
    },
  });

  const comment2 = await prisma.eventComment.create({
    data: {
      eventId: events[0].id,
      memberId: 'alice',
      contentMarkdown: 'Thank you! I\'m really enjoying the practice so far.',
      parentId: comment1.id,
    },
  });

  const comment3 = await prisma.eventComment.create({
    data: {
      eventId: events[3].id,
      memberId: 'emma',
      contentMarkdown: 'Awesome contribution! Can you share more details about the fix?',
    },
  });

  return [comment1, comment2, comment3];
}

async function createSummaries(profiles: any[]) {
  return Promise.all([
    prisma.memberGrowthSummary.create({
      data: {
        memberId: 'alice',
        summaryMarkdown: `# Alice's Growth Journey\n\nAlice has shown remarkable dedication to personal development, balancing inner work with technical skill development.\n\n## Highlights\n- 🧘 Established daily meditation practice\n- 💻 Active code contributor\n- 📚 Continuous learner\n\nAlice exemplifies holistic growth.`,
        tagsJson: JSON.stringify(['dedicated', 'balanced', 'technical', 'mindful']),
      },
    }),
    prisma.memberGrowthSummary.create({
      data: {
        memberId: 'bob',
        summaryMarkdown: `# Bob's Growth Journey\n\nBob is a pillar of the community, dedicated to service and mentorship.\n\n## Highlights\n- 👨‍🏫 Active mentor with 100+ hours\n- 🗺️ Quest leader\n- ❤️ Community builder\n\nBob leads by example and uplifts others.`,
        tagsJson: JSON.stringify(['leader', 'mentor', 'service', 'dedicated']),
      },
    }),
    prisma.memberGrowthSummary.create({
      data: {
        memberId: 'carol',
        summaryMarkdown: `# Carol's Growth Journey\n\nCarol brings creativity and curiosity to everything she explores.\n\n## Highlights\n- 📔 Consistent journaling practice\n- 🧘 Meditation explorer\n- 🎨 Creative thinker\n\nCarol is building sustainable daily practices.`,
        tagsJson: JSON.stringify(['creative', 'curious', 'consistent']),
      },
    }),
  ]);
}

async function createStreaks(profiles: any[]) {
  const now = new Date();
  return Promise.all([
    prisma.growthStreak.create({
      data: {
        memberId: 'alice',
        communityId: 'demo-community',
        streakType: 'daily_meditation',
        currentCount: 15,
        longestCount: 30,
        startDate: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000),
        lastActivityDate: now,
      },
    }),
    prisma.growthStreak.create({
      data: {
        memberId: 'bob',
        communityId: 'demo-community',
        streakType: 'daily_checkin',
        currentCount: 45,
        longestCount: 45,
        startDate: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000),
        lastActivityDate: now,
      },
    }),
    prisma.growthStreak.create({
      data: {
        memberId: 'carol',
        communityId: 'demo-community',
        streakType: 'daily_journaling',
        currentCount: 30,
        longestCount: 30,
        startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
        lastActivityDate: now,
      },
    }),
  ]);
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
