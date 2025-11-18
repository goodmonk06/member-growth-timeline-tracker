/**
 * Analytics Adapter Interface
 *
 * Allows plugging in different analytics providers (Mixpanel, Segment, etc.)
 */

export interface AnalyticsEvent {
  eventName: string;
  userId?: string;
  properties?: Record<string, any>;
  timestamp?: Date;
}

export interface IAnalyticsAdapter {
  /**
   * Track an event
   */
  track(event: AnalyticsEvent): Promise<void>;

  /**
   * Identify a user with properties
   */
  identify(userId: string, properties: Record<string, any>): Promise<void>;

  /**
   * Track milestone achieved
   */
  trackMilestoneAchieved(params: {
    userId: string;
    milestoneId: string;
    milestoneName: string;
    category: string;
    points: number;
  }): Promise<void>;

  /**
   * Track goal created
   */
  trackGoalCreated(params: {
    userId: string;
    goalId: string;
    goalTitle: string;
    targetDate?: Date;
  }): Promise<void>;

  /**
   * Track goal completed
   */
  trackGoalCompleted(params: {
    userId: string;
    goalId: string;
    goalTitle: string;
    daysToComplete: number;
  }): Promise<void>;

  /**
   * Track pathway enrollment
   */
  trackPathwayEnrolled(params: {
    userId: string;
    pathwayId: string;
    pathwayName: string;
    category: string;
  }): Promise<void>;

  /**
   * Track pathway completion
   */
  trackPathwayCompleted(params: {
    userId: string;
    pathwayId: string;
    pathwayName: string;
    daysToComplete: number;
    stepsCompleted: number;
  }): Promise<void>;

  /**
   * Track social interaction
   */
  trackSocialInteraction(params: {
    userId: string;
    interactionType: 'reaction' | 'comment';
    targetEventId: string;
  }): Promise<void>;
}

/**
 * In-Memory Analytics Adapter (for development)
 */
export class InMemoryAnalyticsAdapter implements IAnalyticsAdapter {
  private events: AnalyticsEvent[] = [];
  private userProperties: Map<string, Record<string, any>> = new Map();

  async track(event: AnalyticsEvent): Promise<void> {
    this.events.push({
      ...event,
      timestamp: event.timestamp || new Date(),
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log('[Analytics]', event);
    }
  }

  async identify(userId: string, properties: Record<string, any>): Promise<void> {
    const existing = this.userProperties.get(userId) || {};
    this.userProperties.set(userId, { ...existing, ...properties });

    if (process.env.NODE_ENV !== 'production') {
      console.log('[Analytics] Identify:', { userId, properties });
    }
  }

  async trackMilestoneAchieved(params: {
    userId: string;
    milestoneId: string;
    milestoneName: string;
    category: string;
    points: number;
  }): Promise<void> {
    await this.track({
      eventName: 'milestone_achieved',
      userId: params.userId,
      properties: {
        milestone_id: params.milestoneId,
        milestone_name: params.milestoneName,
        category: params.category,
        points: params.points,
      },
    });
  }

  async trackGoalCreated(params: {
    userId: string;
    goalId: string;
    goalTitle: string;
    targetDate?: Date;
  }): Promise<void> {
    await this.track({
      eventName: 'goal_created',
      userId: params.userId,
      properties: {
        goal_id: params.goalId,
        goal_title: params.goalTitle,
        has_target_date: !!params.targetDate,
      },
    });
  }

  async trackGoalCompleted(params: {
    userId: string;
    goalId: string;
    goalTitle: string;
    daysToComplete: number;
  }): Promise<void> {
    await this.track({
      eventName: 'goal_completed',
      userId: params.userId,
      properties: {
        goal_id: params.goalId,
        goal_title: params.goalTitle,
        days_to_complete: params.daysToComplete,
      },
    });
  }

  async trackPathwayEnrolled(params: {
    userId: string;
    pathwayId: string;
    pathwayName: string;
    category: string;
  }): Promise<void> {
    await this.track({
      eventName: 'pathway_enrolled',
      userId: params.userId,
      properties: {
        pathway_id: params.pathwayId,
        pathway_name: params.pathwayName,
        category: params.category,
      },
    });
  }

  async trackPathwayCompleted(params: {
    userId: string;
    pathwayId: string;
    pathwayName: string;
    daysToComplete: number;
    stepsCompleted: number;
  }): Promise<void> {
    await this.track({
      eventName: 'pathway_completed',
      userId: params.userId,
      properties: {
        pathway_id: params.pathwayId,
        pathway_name: params.pathwayName,
        days_to_complete: params.daysToComplete,
        steps_completed: params.stepsCompleted,
      },
    });
  }

  async trackSocialInteraction(params: {
    userId: string;
    interactionType: 'reaction' | 'comment';
    targetEventId: string;
  }): Promise<void> {
    await this.track({
      eventName: 'social_interaction',
      userId: params.userId,
      properties: {
        interaction_type: params.interactionType,
        target_event_id: params.targetEventId,
      },
    });
  }

  // Debug/testing methods
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  getUserProperties(userId: string): Record<string, any> | undefined {
    return this.userProperties.get(userId);
  }

  clear(): void {
    this.events = [];
    this.userProperties.clear();
  }
}

// Default adapter instance
export const analyticsAdapter: IAnalyticsAdapter = new InMemoryAnalyticsAdapter();
