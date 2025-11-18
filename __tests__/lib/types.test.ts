import {
  CreateGrowthMilestoneSchema,
  CreateGrowthEventSchema,
  UpdateGrowthSummarySchema,
  EvidenceRefSchema,
  MilestoneCategoryEnum,
} from '@/lib/types';

describe('Type Validation Schemas', () => {
  describe('MilestoneCategoryEnum', () => {
    it('should accept valid categories', () => {
      expect(MilestoneCategoryEnum.parse('inner_work')).toBe('inner_work');
      expect(MilestoneCategoryEnum.parse('skill')).toBe('skill');
      expect(MilestoneCategoryEnum.parse('service')).toBe('service');
      expect(MilestoneCategoryEnum.parse('other')).toBe('other');
    });

    it('should reject invalid categories', () => {
      expect(() => MilestoneCategoryEnum.parse('invalid')).toThrow();
    });
  });

  describe('CreateGrowthMilestoneSchema', () => {
    it('should validate a valid milestone', () => {
      const validMilestone = {
        communityId: 'test-community',
        key: 'test_milestone',
        name: 'Test Milestone',
        descriptionMarkdown: 'This is a test milestone',
        category: 'skill',
      };

      const result = CreateGrowthMilestoneSchema.parse(validMilestone);
      expect(result).toEqual(validMilestone);
    });

    it('should default category to "other"', () => {
      const milestone = {
        communityId: 'test-community',
        key: 'test_milestone',
        name: 'Test Milestone',
        descriptionMarkdown: 'This is a test milestone',
      };

      const result = CreateGrowthMilestoneSchema.parse(milestone);
      expect(result.category).toBe('other');
    });

    it('should reject missing required fields', () => {
      const invalidMilestone = {
        communityId: 'test-community',
        // missing key, name, descriptionMarkdown
      };

      expect(() => CreateGrowthMilestoneSchema.parse(invalidMilestone)).toThrow();
    });
  });

  describe('CreateGrowthEventSchema', () => {
    it('should validate a valid event', () => {
      const validEvent = {
        memberId: 'test-member',
        milestoneId: 'milestone-123',
        ts: new Date('2024-01-01'),
        notesMarkdown: 'Great progress!',
        evidenceRefJson: '{"type": "quest", "id": "q1"}',
      };

      const result = CreateGrowthEventSchema.parse(validEvent);
      expect(result.memberId).toBe('test-member');
      expect(result.milestoneId).toBe('milestone-123');
      expect(result.ts).toBeInstanceOf(Date);
    });

    it('should coerce string dates to Date objects', () => {
      const event = {
        memberId: 'test-member',
        milestoneId: 'milestone-123',
        ts: '2024-01-01',
      };

      const result = CreateGrowthEventSchema.parse(event);
      expect(result.ts).toBeInstanceOf(Date);
    });

    it('should accept optional fields as undefined', () => {
      const minimalEvent = {
        memberId: 'test-member',
        milestoneId: 'milestone-123',
        ts: new Date(),
      };

      const result = CreateGrowthEventSchema.parse(minimalEvent);
      expect(result.notesMarkdown).toBeUndefined();
      expect(result.evidenceRefJson).toBeUndefined();
    });
  });

  describe('UpdateGrowthSummarySchema', () => {
    it('should validate a valid summary update', () => {
      const validUpdate = {
        memberId: 'test-member',
        summaryMarkdown: '# My Growth\n\nI have grown!',
        tagsJson: '["active", "mentor"]',
      };

      const result = UpdateGrowthSummarySchema.parse(validUpdate);
      expect(result).toEqual(validUpdate);
    });

    it('should accept summary without tags', () => {
      const update = {
        memberId: 'test-member',
        summaryMarkdown: '# My Growth',
      };

      const result = UpdateGrowthSummarySchema.parse(update);
      expect(result.tagsJson).toBeUndefined();
    });
  });

  describe('EvidenceRefSchema', () => {
    it('should validate a complete evidence reference', () => {
      const validRef = {
        type: 'quest',
        id: 'quest-123',
        title: 'My First Quest',
        url: 'https://example.com/quest/123',
      };

      const result = EvidenceRefSchema.parse(validRef);
      expect(result).toEqual(validRef);
    });

    it('should validate minimal evidence reference', () => {
      const minimalRef = {
        type: 'ritual',
        id: 'ritual-456',
      };

      const result = EvidenceRefSchema.parse(minimalRef);
      expect(result.type).toBe('ritual');
      expect(result.id).toBe('ritual-456');
      expect(result.title).toBeUndefined();
      expect(result.url).toBeUndefined();
    });

    it('should reject invalid evidence type', () => {
      const invalidRef = {
        type: 'invalid_type',
        id: 'some-id',
      };

      expect(() => EvidenceRefSchema.parse(invalidRef)).toThrow();
    });
  });
});
