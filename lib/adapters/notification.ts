/**
 * Notification Adapter Interface
 *
 * Allows plugging in different notification providers (email, SMS, push, webhooks)
 */

export interface NotificationPayload {
  to: string; // recipient identifier (email, phone, user ID, etc.)
  subject?: string;
  message: string;
  metadata?: Record<string, any>;
}

export interface INotificationAdapter {
  /**
   * Send a notification
   */
  send(payload: NotificationPayload): Promise<void>;

  /**
   * Send a milestone achieved notification
   */
  sendMilestoneAchieved(params: {
    memberId: string;
    memberName: string;
    milestoneName: string;
    timestamp: Date;
  }): Promise<void>;

  /**
   * Send a goal completed notification
   */
  sendGoalCompleted(params: {
    memberId: string;
    memberName: string;
    goalTitle: string;
    completedAt: Date;
  }): Promise<void>;

  /**
   * Send a pathway progress notification
   */
  sendPathwayProgress(params: {
    memberId: string;
    memberName: string;
    pathwayName: string;
    progress: number;
  }): Promise<void>;

  /**
   * Send a comment notification
   */
  sendCommentNotification(params: {
    recipientId: string;
    commenterName: string;
    eventTitle: string;
    commentPreview: string;
  }): Promise<void>;
}

/**
 * Console Notification Adapter (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    console.log('[Notification]', payload);
  }

  async sendMilestoneAchieved(params: {
    memberId: string;
    memberName: string;
    milestoneName: string;
    timestamp: Date;
  }): Promise<void> {
    console.log('[Milestone Achieved]', {
      to: params.memberId,
      message: `${params.memberName} achieved: ${params.milestoneName}`,
      timestamp: params.timestamp,
    });
  }

  async sendGoalCompleted(params: {
    memberId: string;
    memberName: string;
    goalTitle: string;
    completedAt: Date;
  }): Promise<void> {
    console.log('[Goal Completed]', {
      to: params.memberId,
      message: `${params.memberName} completed goal: ${params.goalTitle}`,
      completedAt: params.completedAt,
    });
  }

  async sendPathwayProgress(params: {
    memberId: string;
    memberName: string;
    pathwayName: string;
    progress: number;
  }): Promise<void> {
    console.log('[Pathway Progress]', {
      to: params.memberId,
      message: `${params.memberName} is ${params.progress}% through ${params.pathwayName}`,
    });
  }

  async sendCommentNotification(params: {
    recipientId: string;
    commenterName: string;
    eventTitle: string;
    commentPreview: string;
  }): Promise<void> {
    console.log('[New Comment]', {
      to: params.recipientId,
      message: `${params.commenterName} commented on ${params.eventTitle}: "${params.commentPreview}"`,
    });
  }
}

/**
 * Webhook Notification Adapter
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<void> {
    try {
      await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Failed to send webhook notification:', error);
      throw error;
    }
  }

  async sendMilestoneAchieved(params: {
    memberId: string;
    memberName: string;
    milestoneName: string;
    timestamp: Date;
  }): Promise<void> {
    await this.send({
      to: params.memberId,
      subject: 'Milestone Achieved',
      message: `${params.memberName} achieved: ${params.milestoneName}`,
      metadata: {
        type: 'milestone_achieved',
        ...params,
      },
    });
  }

  async sendGoalCompleted(params: {
    memberId: string;
    memberName: string;
    goalTitle: string;
    completedAt: Date;
  }): Promise<void> {
    await this.send({
      to: params.memberId,
      subject: 'Goal Completed',
      message: `${params.memberName} completed goal: ${params.goalTitle}`,
      metadata: {
        type: 'goal_completed',
        ...params,
      },
    });
  }

  async sendPathwayProgress(params: {
    memberId: string;
    memberName: string;
    pathwayName: string;
    progress: number;
  }): Promise<void> {
    await this.send({
      to: params.memberId,
      subject: 'Pathway Progress',
      message: `${params.memberName} is ${params.progress}% through ${params.pathwayName}`,
      metadata: {
        type: 'pathway_progress',
        ...params,
      },
    });
  }

  async sendCommentNotification(params: {
    recipientId: string;
    commenterName: string;
    eventTitle: string;
    commentPreview: string;
  }): Promise<void> {
    await this.send({
      to: params.recipientId,
      subject: 'New Comment',
      message: `${params.commenterName} commented on ${params.eventTitle}`,
      metadata: {
        type: 'new_comment',
        ...params,
      },
    });
  }
}

// Default adapter instance (can be swapped based on environment)
export const notificationAdapter: INotificationAdapter = process.env.WEBHOOK_URL
  ? new WebhookNotificationAdapter(process.env.WEBHOOK_URL)
  : new ConsoleNotificationAdapter();
