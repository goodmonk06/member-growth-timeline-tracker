/**
 * Domain Event Types
 *
 * Typed events for the growth tracking domain
 */

export interface DomainEvent {
  type: string;
  timestamp: Date;
  payload: any;
}

// Milestone Events
export interface MilestoneAchievedEvent extends DomainEvent {
  type: 'milestone.achieved';
  payload: {
    eventId: string;
    memberId: string;
    memberName: string;
    milestoneId: string;
    milestoneName: string;
    category: string;
    pointsEarned: number;
  };
}

// Goal Events
export interface GoalCreatedEvent extends DomainEvent {
  type: 'goal.created';
  payload: {
    goalId: string;
    memberId: string;
    title: string;
    targetDate?: Date;
  };
}

export interface GoalUpdatedEvent extends DomainEvent {
  type: 'goal.updated';
  payload: {
    goalId: string;
    memberId: string;
    changes: Record<string, any>;
  };
}

export interface GoalCompletedEvent extends DomainEvent {
  type: 'goal.completed';
  payload: {
    goalId: string;
    memberId: string;
    title: string;
    createdAt: Date;
    completedAt: Date;
  };
}

// Pathway Events
export interface PathwayEnrolledEvent extends DomainEvent {
  type: 'pathway.enrolled';
  payload: {
    enrollmentId: string;
    memberId: string;
    pathwayId: string;
    pathwayName: string;
  };
}

export interface PathwayProgressUpdatedEvent extends DomainEvent {
  type: 'pathway.progress_updated';
  payload: {
    enrollmentId: string;
    memberId: string;
    pathwayId: string;
    progress: number;
    status: string;
  };
}

export interface PathwayCompletedEvent extends DomainEvent {
  type: 'pathway.completed';
  payload: {
    enrollmentId: string;
    memberId: string;
    pathwayId: string;
    pathwayName: string;
    startedAt: Date;
    completedAt: Date;
  };
}

// Social Events
export interface EventReactedEvent extends DomainEvent {
  type: 'event.reacted';
  payload: {
    reactionId: string;
    eventId: string;
    memberId: string;
    emoji: string;
    eventOwnerId: string;
  };
}

export interface EventCommentedEvent extends DomainEvent {
  type: 'event.commented';
  payload: {
    commentId: string;
    eventId: string;
    memberId: string;
    memberName: string;
    contentPreview: string;
    eventOwnerId: string;
    parentCommentId?: string;
  };
}

// Streak Events
export interface StreakUpdatedEvent extends DomainEvent {
  type: 'streak.updated';
  payload: {
    streakId: string;
    memberId: string;
    streakType: string;
    currentCount: number;
    isNewRecord: boolean;
  };
}

export interface StreakBrokenEvent extends DomainEvent {
  type: 'streak.broken';
  payload: {
    streakId: string;
    memberId: string;
    streakType: string;
    finalCount: number;
  };
}

// Profile Events
export interface ProfileCreatedEvent extends DomainEvent {
  type: 'profile.created';
  payload: {
    memberId: string;
    communityId: string;
    displayName: string;
  };
}

export interface ProfileUpdatedEvent extends DomainEvent {
  type: 'profile.updated';
  payload: {
    memberId: string;
    changes: Record<string, any>;
  };
}

// Union type of all events
export type GrowthEvent =
  | MilestoneAchievedEvent
  | GoalCreatedEvent
  | GoalUpdatedEvent
  | GoalCompletedEvent
  | PathwayEnrolledEvent
  | PathwayProgressUpdatedEvent
  | PathwayCompletedEvent
  | EventReactedEvent
  | EventCommentedEvent
  | StreakUpdatedEvent
  | StreakBrokenEvent
  | ProfileCreatedEvent
  | ProfileUpdatedEvent;
