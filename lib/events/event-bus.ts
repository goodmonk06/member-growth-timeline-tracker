/**
 * Event Bus for Domain Events
 *
 * Simple pub/sub system for domain events within the application
 */

import { logger } from '../logger';
import { metrics } from '../metrics';
import type { GrowthEvent, DomainEvent } from './types';

type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void;

class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();
  private globalHandlers: EventHandler[] = [];

  /**
   * Subscribe to a specific event type
   */
  on<T extends GrowthEvent>(eventType: T['type'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler as EventHandler);
    this.handlers.set(eventType, handlers);

    logger.debug(`Event handler registered for: ${eventType}`);
  }

  /**
   * Subscribe to all events
   */
  onAny(handler: EventHandler): void {
    this.globalHandlers.push(handler);
    logger.debug('Global event handler registered');
  }

  /**
   * Unsubscribe from a specific event type
   */
  off<T extends GrowthEvent>(eventType: T['type'], handler: EventHandler<T>): void {
    const handlers = this.handlers.get(eventType) || [];
    const index = handlers.indexOf(handler as EventHandler);
    if (index > -1) {
      handlers.splice(index, 1);
      this.handlers.set(eventType, handlers);
    }
  }

  /**
   * Emit an event
   */
  async emit(event: GrowthEvent): Promise<void> {
    const startTime = Date.now();

    logger.info(`Event emitted: ${event.type}`, {
      payload: event.payload,
    });

    metrics.counter('events.emitted', 1, { type: event.type });

    // Call type-specific handlers
    const specificHandlers = this.handlers.get(event.type) || [];
    const allHandlers = [...specificHandlers, ...this.globalHandlers];

    const promises = allHandlers.map(async (handler) => {
      try {
        await handler(event);
      } catch (error) {
        logger.error(`Error in event handler for ${event.type}`, error);
        metrics.counter('events.handler_errors', 1, { type: event.type });
      }
    });

    await Promise.all(promises);

    const duration = Date.now() - startTime;
    metrics.histogram('events.processing_time_ms', duration, { type: event.type });
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clearAll(): void {
    this.handlers.clear();
    this.globalHandlers = [];
  }

  /**
   * Get registered handler count for debugging
   */
  getHandlerCount(eventType?: string): number {
    if (eventType) {
      return (this.handlers.get(eventType) || []).length;
    }
    let total = this.globalHandlers.length;
    this.handlers.forEach((handlers) => {
      total += handlers.length;
    });
    return total;
  }
}

// Singleton instance
export const eventBus = new EventBus();

// Helper functions for emitting common events
export const emitMilestoneAchieved = (payload: {
  eventId: string;
  memberId: string;
  memberName: string;
  milestoneId: string;
  milestoneName: string;
  category: string;
  pointsEarned: number;
}) => {
  return eventBus.emit({
    type: 'milestone.achieved',
    timestamp: new Date(),
    payload,
  });
};

export const emitGoalCreated = (payload: {
  goalId: string;
  memberId: string;
  title: string;
  targetDate?: Date;
}) => {
  return eventBus.emit({
    type: 'goal.created',
    timestamp: new Date(),
    payload,
  });
};

export const emitGoalCompleted = (payload: {
  goalId: string;
  memberId: string;
  title: string;
  createdAt: Date;
  completedAt: Date;
}) => {
  return eventBus.emit({
    type: 'goal.completed',
    timestamp: new Date(),
    payload,
  });
};

export const emitPathwayEnrolled = (payload: {
  enrollmentId: string;
  memberId: string;
  pathwayId: string;
  pathwayName: string;
}) => {
  return eventBus.emit({
    type: 'pathway.enrolled',
    timestamp: new Date(),
    payload,
  });
};

export const emitPathwayCompleted = (payload: {
  enrollmentId: string;
  memberId: string;
  pathwayId: string;
  pathwayName: string;
  startedAt: Date;
  completedAt: Date;
}) => {
  return eventBus.emit({
    type: 'pathway.completed',
    timestamp: new Date(),
    payload,
  });
};

export const emitEventReacted = (payload: {
  reactionId: string;
  eventId: string;
  memberId: string;
  emoji: string;
  eventOwnerId: string;
}) => {
  return eventBus.emit({
    type: 'event.reacted',
    timestamp: new Date(),
    payload,
  });
};

export const emitEventCommented = (payload: {
  commentId: string;
  eventId: string;
  memberId: string;
  memberName: string;
  contentPreview: string;
  eventOwnerId: string;
  parentCommentId?: string;
}) => {
  return eventBus.emit({
    type: 'event.commented',
    timestamp: new Date(),
    payload,
  });
};
