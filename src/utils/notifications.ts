import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { useTrainingStore } from '../store/useTrainingStore';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationData {
  type: 'training_reminder' | 'streak_alert' | 'achievement' | 'motivational';
  title: string;
  body: string;
  data?: any;
}

export class NotificationService {
  private static instance: NotificationService;
  private isInitialized = false;

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Check permissions (do NOT request here – permission prompt is controlled by screens like PaywallStep2)
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        console.log('Notification permissions not granted');
        return;
      }

      // Configure for Android
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('training-reminders', {
          name: 'Training Reminders',
          description: 'Reminders for your basketball training sessions',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#111827',
        });

        await Notifications.setNotificationChannelAsync('achievements', {
          name: 'Achievements',
          description: 'Notifications for unlocked achievements',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#10B981',
        });

        await Notifications.setNotificationChannelAsync('streak-alerts', {
          name: 'Streak Alerts',
          description: 'Notifications about your training streak',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#F59E0B',
        });
      }

      this.isInitialized = true;
      console.log('Notification service initialized');
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  // Schedule daily training reminder
  async scheduleDailyReminder(hour: number = 18, minute: number = 0): Promise<string> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🏀 Time to Train!',
          body: 'Your basketball training session is waiting for you. Let\'s improve your game!',
          data: { type: 'training_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          hour,
          minute,
          repeats: true,
        },
      });

      console.log('Daily reminder scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling daily reminder:', error);
      throw error;
    }
  }

  // Schedule streak protection reminder (if user hasn't trained in 24 hours)
  async scheduleStreakProtection(): Promise<string> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔥 Don\'t Break Your Streak!',
          body: 'You\'re on fire! Don\'t let your training streak end. Quick 5-minute session?',
          data: { type: 'streak_alert' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 24 * 60 * 60, // 24 hours
        },
      });

      console.log('Streak protection scheduled:', identifier);
      return identifier;
    } catch (error) {
      console.error('Error scheduling streak protection:', error);
      throw error;
    }
  }

  // Schedule Free Trial reminder (24 hours before trial ends)
  async scheduleTrialReminder(trialStartDate: Date): Promise<string> {
    try {
      // Calculate 24 hours before trial ends (trial is 3 days = 72 hours)
      const trialEndDate = new Date(trialStartDate.getTime() + (3 * 24 * 60 * 60 * 1000)); // 3 days
      const reminderDate = new Date(trialEndDate.getTime() - (24 * 60 * 60 * 1000)); // 24 hours before
      
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Free Trial Ending Soon!',
          data: { type: 'trial_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminderDate,
        },
      });

      console.log('Trial reminder scheduled for:', reminderDate);
      return identifier;
    } catch (error) {
      console.error('Error scheduling trial reminder:', error);
      throw error;
    }
  }

  // Schedule Free Trial urgent reminder (2 hours before trial ends)
  async scheduleTrialUrgentReminder(trialStartDate: Date): Promise<string> {
    try {
      // Calculate 2 hours before trial ends
      const trialEndDate = new Date(trialStartDate.getTime() + (3 * 24 * 60 * 60 * 1000)); // 3 days
      const urgentReminderDate = new Date(trialEndDate.getTime() - (2 * 60 * 60 * 1000)); // 2 hours before
      
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Free Trial Ending in 2 Hours!',
          body: 'Your free trial ends soon! Upgrade now to keep your training progress and unlock all features.',
          data: { type: 'trial_urgent' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: urgentReminderDate,
        },
      });

      console.log('Trial urgent reminder scheduled for:', urgentReminderDate);
      return identifier;
    } catch (error) {
      console.error('Error scheduling trial urgent reminder:', error);
      throw error;
    }
  }

  // Send immediate notification
  async sendNotification(notification: NotificationData): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.body,
          data: notification.data || {},
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Send achievement notification
  async sendAchievementNotification(achievement: string): Promise<void> {
    const messages = {
      'week_streak': {
        title: '🎉 Week Streak Unlocked!',
        body: 'Amazing! You\'ve trained for 7 days straight. You\'re on fire! 🔥'
      },
      'month_streak': {
        title: '🏆 Month Streak Unlocked!',
        body: 'Incredible! 30 days of dedication. You\'re a true champion! 💪'
      },
      'first_10': {
        title: '🌟 First 10 Workouts!',
        body: 'Great start! You\'ve completed your first 10 workouts. Keep it up!'
      },
      'dedicated_50': {
        title: '💎 Dedicated 50 Workouts!',
        body: 'Outstanding dedication! 50 workouts completed. You\'re unstoppable!'
      },
      '5_hours': {
        title: '⏰ 5 Hours of Training!',
        body: 'Fantastic! You\'ve spent 5 hours improving your game. Time well invested!'
      },
      '20_hours': {
        title: '🎯 20 Hours Master!',
        body: 'Incredible! 20 hours of training. You\'re becoming a basketball master!'
      }
    };

    const message = messages[achievement as keyof typeof messages];
    if (message) {
      await this.sendNotification({
        type: 'achievement',
        title: message.title,
        body: message.body,
        data: { achievement }
      });
    }
  }

  // Send motivational message
  async sendMotivationalMessage(): Promise<void> {
    const messages = [
      {
        title: '💪 You\'ve Got This!',
        body: 'Every champion was once a beginner. Keep pushing forward!'
      },
      {
        title: '🏀 Practice Makes Perfect',
        body: 'The best players practice when no one is watching. You\'re building greatness!'
      },
      {
        title: '🔥 Consistency is Key',
        body: 'Small daily improvements lead to big results. You\'re on the right track!'
      },
      {
        title: '⭐ Dream Big, Train Hard',
        body: 'Your basketball dreams are one workout closer. Keep grinding!'
      },
      {
        title: '🎯 Focus on Progress',
        body: 'Every shot, every drill, every workout matters. You\'re getting better!'
      }
    ];

    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    await this.sendNotification({
      type: 'motivational',
      title: randomMessage.title,
      body: randomMessage.body
    });
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  }

  // Cancel specific notification
  async cancelNotification(identifier: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      console.log('Notification cancelled:', identifier);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  }

  // Cancel only training reminders (keep other notifications like trial reminders)
  async cancelTrainingReminders(): Promise<void> {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      const trainingIds = scheduled
        .filter(req => (req.content.data as any)?.type === 'training_reminder')
        .map(req => req.identifier);

      for (const id of trainingIds) {
        await Notifications.cancelScheduledNotificationAsync(id);
      }

      console.log('Training reminders cancelled:', trainingIds);
    } catch (error) {
      console.error('Error cancelling training reminders:', error);
    }
  }

  // Get scheduled notifications
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Check if notifications are enabled
  async areNotificationsEnabled(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking notification permissions:', error);
      return false;
    }
  }

  // Request notification permissions
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  // Schedule workout reminder
  async scheduleWorkoutReminder(workoutTime: Date, workoutTitle: string): Promise<string> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🏀 Time for Your Workout!',
          body: `Ready to start ${workoutTitle}? Let's get better together!`,
          data: { type: 'workout_reminder', workoutTitle },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: workoutTime,
        },
      });

      console.log('Workout reminder scheduled for:', workoutTime);
      return identifier;
    } catch (error) {
      console.error('Error scheduling workout reminder:', error);
      throw error;
    }
  }

  // Schedule motivational message
  async scheduleMotivationalMessage(): Promise<string> {
    try {
      const messages = [
        "💪 You're building the skills of a champion! Keep going!",
        "🏀 Every shot you take makes you better. Stay consistent!",
        "⭐ Great job on your progress! You're getting stronger every day!",
        "🎯 Focus on your goals. You're closer than you think!",
        "🔥 Your dedication is paying off! Keep up the amazing work!"
      ];

      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0); // 9 AM tomorrow

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🌟 Daily Motivation',
          body: randomMessage,
          data: { type: 'motivational' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: tomorrow,
        },
      });

      console.log('Motivational message scheduled for:', tomorrow);
      return identifier;
    } catch (error) {
      console.error('Error scheduling motivational message:', error);
      throw error;
    }
  }

  // Schedule achievement notification
  async scheduleAchievementNotification(achievementName: string, points: number): Promise<string> {
    try {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🏆 Achievement Unlocked!',
          body: `Congratulations! You've earned "${achievementName}" and ${points} points!`,
          data: { type: 'achievement', achievementName, points },
        },
        trigger: null, // Send immediately
      });

      console.log('Achievement notification sent:', achievementName);
      return identifier;
    } catch (error) {
      console.error('Error sending achievement notification:', error);
      throw error;
    }
  }

  // Schedule streak reminder
  async scheduleStreakReminder(): Promise<string> {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(18, 0, 0, 0); // 6 PM tomorrow

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔥 Don\'t Break Your Streak!',
          body: 'You\'re on fire! Complete today\'s workout to keep your streak alive!',
          data: { type: 'streak_reminder' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: tomorrow,
        },
      });

      console.log('Streak reminder scheduled for:', tomorrow);
      return identifier;
    } catch (error) {
      console.error('Error scheduling streak reminder:', error);
      throw error;
    }
  }

  // Schedule weekly progress report
  async scheduleWeeklyReport(): Promise<string> {
    try {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 7);
      nextWeek.setHours(10, 0, 0, 0); // 10 AM next week

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Weekly Progress Report',
          body: 'Check out your amazing progress this week! You\'re getting better every day!',
          data: { type: 'weekly_report' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: nextWeek,
        },
      });

      console.log('Weekly report scheduled for:', nextWeek);
      return identifier;
    } catch (error) {
      console.error('Error scheduling weekly report:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();