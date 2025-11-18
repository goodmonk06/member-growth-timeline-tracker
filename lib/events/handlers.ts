/**
 * Event Handlers
 *
 * Connect domain events to adapters (notifications, analytics, etc.)
 */

import { eventBus } from './event-bus';
import { notificationAdapter } from '../adapters/notification';
import { analyticsAdapter } from '../adapters/analytics';
import { logger } from '../logger';

/**
 * Register all event handlers
 * Call this during application startup
 */
export function registerEventHandlers() {
  // Milestone Achieved
  eventBus.on('milestone.achieved', async (event) => {
    const { memberId, memberName, milestoneName, category, pointsEarned, timestamp } = event.payload;

    // Send notification
    await notificationAdapter.sendMilestoneAchieved({
      memberId,
      memberName,
      milestoneName,
      timestamp,
    });

    // Track in analytics
    await analyticsAdapter.trackMilestoneAchieved({
      userId: memberId,
      milestoneId: event.payload.milestoneId,
      milestoneName,
      category,
      points: pointsEarned,
    });

    logger.info('Handled milestone.achieved event', { memberId, milestoneName });
  });

  // Goal Created
  eventBus.on('goal.created', async (event) => {
    const { goalId, memberId, title, targetDate } = event.payload;

    await analyticsAdapter.trackGoalCreated({
      userId: memberId,
      goalId,
      goalTitle: title,
      targetDate,
    });

    logger.info('Handled goal.created event', { goalId, memberId });
  });

  // Goal Completed
  eventBus.on('goal.completed', async (event) => {
    const { goalId, memberId, title, createdAt, completedAt } = event.payload;

    // Calculate days to complete
    const daysToComplete = Math.floor(
      (completedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Get member name (in a real app, we'd fetch this)
    const memberName = `Member ${memberId}`;

    // Send notification
    await notificationAdapter.sendGoalCompleted({
      memberId,
      memberName,
      goalTitle: title,
      completedAt,
    });

    // Track in analytics
    await analyticsAdapter.trackGoalCompleted({
      userId: memberId,
      goalId,
      goalTitle: title,
      daysToComplete,
    });

    logger.info('Handled goal.completed event', { goalId, memberId, daysToComplete });
  });

  // Pathway Enrolled
  eventBus.on('pathway.enrolled', async (event) => {
    const { memberId, pathwayId, pathwayName } = event.payload;

    // Get pathway category (in a real app, we'd fetch from DB)
    const category = 'other';

    await analyticsAdapter.trackPathwayEnrolled({
      userId: memberId,
      pathwayId,
      pathwayName,
      category,
    });

    logger.info('Handled pathway.enrolled event', { memberId, pathwayName });
  });

  // Pathway Completed
  eventBus.on('pathway.completed', async (event) => {
    const { enrollmentId, memberId, pathwayId, pathwayName, startedAt, completedAt } = event.payload;

    const daysToComplete = Math.floor(
      (completedAt.getTime() - startedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Get member name
    const memberName = `Member ${memberId}`;

    // Send notification
    await notificationAdapter.sendPathwayProgress({
      memberId,
      memberName,
      pathwayName,
      progress: 100,
    });

    // Track in analytics
    await analyticsAdapter.trackPathwayCompleted({
      userId: memberId,
      pathwayId,
      pathwayName,
      daysToComplete,
      stepsCompleted: 0, // would be fetched from pathway data
    });

    logger.info('Handled pathway.completed event', { memberId, pathwayName, daysToComplete });
  });

  // Event Commented
  eventBus.on('event.commented', async (event) => {
    const { commentId, eventId, memberId, memberName, contentPreview, eventOwnerId } = event.payload;

    // Don't notify if commenting on own event
    if (memberId !== eventOwnerId) {
      await notificationAdapter.sendCommentNotification({
        recipientId: eventOwnerId,
        commenterName: memberName,
        eventTitle: 'your achievement',
        commentPreview: contentPreview,
      });
    }

    // Track analytics
    await analyticsAdapter.trackSocialInteraction({
      userId: memberId,
      interactionType: 'comment',
      targetEventId: eventId,
    });

    logger.info('Handled event.commented event', { commentId, memberId });
  });

  // Event Reacted
  eventBus.on('event.reacted', async (event) => {
    const { memberId, eventId } = event.payload;

    await analyticsAdapter.trackSocialInteraction({
      userId: memberId,
      interactionType: 'reaction',
      targetEventId: eventId,
    });

    logger.info('Handled event.reacted event', { memberId, eventId });
  });

  // Profile Created
  eventBus.on('profile.created', async (event) => {
    const { memberId, communityId, displayName } = event.payload;

    await analyticsAdapter.identify(memberId, {
      community_id: communityId,
      display_name: displayName,
      created_at: event.timestamp,
    });

    logger.info('Handled profile.created event', { memberId });
  });

  logger.info('All event handlers registered');
}
