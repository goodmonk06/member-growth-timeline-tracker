import { z } from 'zod';

// Enums
export const MilestoneCategoryEnum = z.enum(['inner_work', 'skill', 'service', 'other']);
export type MilestoneCategory = z.infer<typeof MilestoneCategoryEnum>;

export const GoalStatusEnum = z.enum(['draft', 'active', 'completed', 'abandoned']);
export type GoalStatus = z.infer<typeof GoalStatusEnum>;

export const PathwayStatusEnum = z.enum(['not_started', 'in_progress', 'completed', 'paused']);
export type PathwayStatus = z.infer<typeof PathwayStatusEnum>;

// Growth Milestone schemas
export const CreateGrowthMilestoneSchema = z.object({
  communityId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  descriptionMarkdown: z.string(),
  category: MilestoneCategoryEnum.default('other'),
});

export type CreateGrowthMilestone = z.infer<typeof CreateGrowthMilestoneSchema>;

// Growth Event schemas
export const CreateGrowthEventSchema = z.object({
  memberId: z.string().min(1),
  milestoneId: z.string().min(1),
  ts: z.coerce.date(),
  notesMarkdown: z.string().optional(),
  evidenceRefJson: z.string().optional(), // Should be valid JSON string
});

export type CreateGrowthEvent = z.infer<typeof CreateGrowthEventSchema>;

// Member Growth Summary schemas
export const UpdateGrowthSummarySchema = z.object({
  memberId: z.string().min(1),
  summaryMarkdown: z.string(),
  tagsJson: z.string().optional(), // Should be valid JSON array string
});

export type UpdateGrowthSummary = z.infer<typeof UpdateGrowthSummarySchema>;

// Evidence reference structure (for JSON validation)
export const EvidenceRefSchema = z.object({
  type: z.enum(['quest', 'ritual', 'artifact', 'other']),
  id: z.string(),
  title: z.string().optional(),
  url: z.string().optional(),
});

export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;

// Member Profile schemas
export const CreateMemberProfileSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().min(1),
  displayName: z.string().min(1),
  bio: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  timezone: z.string().default('UTC'),
  preferencesJson: z.string().optional(),
});

export type CreateMemberProfile = z.infer<typeof CreateMemberProfileSchema>;

export const UpdateMemberProfileSchema = z.object({
  displayName: z.string().min(1).optional(),
  bio: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  timezone: z.string().optional(),
  preferencesJson: z.string().optional(),
});

export type UpdateMemberProfile = z.infer<typeof UpdateMemberProfileSchema>;

// Growth Goal schemas
export const CreateGrowthGoalSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().min(1),
  title: z.string().min(1),
  descriptionMarkdown: z.string().optional(),
  targetMilestoneId: z.string().optional(),
  targetDate: z.coerce.date().optional(),
  status: GoalStatusEnum.default('draft'),
  progress: z.number().min(0).max(100).default(0),
  metadataJson: z.string().optional(),
});

export type CreateGrowthGoal = z.infer<typeof CreateGrowthGoalSchema>;

export const UpdateGrowthGoalSchema = z.object({
  title: z.string().min(1).optional(),
  descriptionMarkdown: z.string().optional(),
  targetMilestoneId: z.string().optional(),
  targetDate: z.coerce.date().optional(),
  status: GoalStatusEnum.optional(),
  progress: z.number().min(0).max(100).optional(),
  metadataJson: z.string().optional(),
});

export type UpdateGrowthGoal = z.infer<typeof UpdateGrowthGoalSchema>;

// Growth Pathway schemas
export const CreateGrowthPathwaySchema = z.object({
  communityId: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  descriptionMarkdown: z.string(),
  category: MilestoneCategoryEnum.default('other'),
  estimatedDays: z.number().int().positive().optional(),
  iconEmoji: z.string().optional(),
  isPublished: z.boolean().default(false),
});

export type CreateGrowthPathway = z.infer<typeof CreateGrowthPathwaySchema>;

export const AddPathwayStepSchema = z.object({
  milestoneId: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  isOptional: z.boolean().default(false),
  descriptionOverride: z.string().optional(),
});

export type AddPathwayStep = z.infer<typeof AddPathwayStepSchema>;

// Member Pathway Enrollment schemas
export const EnrollInPathwaySchema = z.object({
  memberId: z.string().min(1),
  pathwayId: z.string().min(1),
});

export type EnrollInPathway = z.infer<typeof EnrollInPathwaySchema>;

export const UpdatePathwayProgressSchema = z.object({
  status: PathwayStatusEnum.optional(),
  progress: z.number().min(0).max(100).optional(),
});

export type UpdatePathwayProgress = z.infer<typeof UpdatePathwayProgressSchema>;

// Event Reaction schemas
export const CreateEventReactionSchema = z.object({
  eventId: z.string().min(1),
  memberId: z.string().min(1),
  emoji: z.string().min(1).max(10),
});

export type CreateEventReaction = z.infer<typeof CreateEventReactionSchema>;

// Event Comment schemas
export const CreateEventCommentSchema = z.object({
  eventId: z.string().min(1),
  memberId: z.string().min(1),
  contentMarkdown: z.string().min(1),
  parentId: z.string().optional(),
});

export type CreateEventComment = z.infer<typeof CreateEventCommentSchema>;

export const UpdateEventCommentSchema = z.object({
  contentMarkdown: z.string().min(1),
});

export type UpdateEventComment = z.infer<typeof UpdateEventCommentSchema>;

// Growth Streak schemas
export const CreateGrowthStreakSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().min(1),
  streakType: z.string().min(1),
  startDate: z.coerce.date(),
  metadataJson: z.string().optional(),
});

export type CreateGrowthStreak = z.infer<typeof CreateGrowthStreakSchema>;

export const UpdateGrowthStreakSchema = z.object({
  currentCount: z.number().int().nonnegative(),
  longestCount: z.number().int().nonnegative(),
  lastActivityDate: z.coerce.date(),
  metadataJson: z.string().optional(),
});

export type UpdateGrowthStreak = z.infer<typeof UpdateGrowthStreakSchema>;
