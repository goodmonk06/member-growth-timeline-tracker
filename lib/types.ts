import { z } from 'zod';

// Enums
export const MilestoneCategoryEnum = z.enum(['inner_work', 'skill', 'service', 'other']);
export type MilestoneCategory = z.infer<typeof MilestoneCategoryEnum>;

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
