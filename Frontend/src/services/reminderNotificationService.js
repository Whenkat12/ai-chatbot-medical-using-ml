class ReminderNotificationService {
  constructor() {
    this.scheduledNotifications = new Map();
    this.isInitialized = false;
  }

  async initialize() {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported in this browser');
      return false;
    }

    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        this.isInitialized = true;
        return true;
      }
    } else if (Notification.permission === 'granted') {
      this.isInitialized = true;
      return true;
    }

    return false;
  }

  scheduleReminder(reminder) {
    if (!this.isInitialized) {
      console.warn('Notification service not initialized');
      return;
    }

    const reminderId = reminder.id;
    
    // Clear any existing notifications for this reminder
    this.clearReminder(reminderId);

    // Schedule notifications for each time
    reminder.times.forEach((time, index) => {
      if (!time || !time.trim()) return;

      const [hours, minutes] = time.split(':');
      const reminderDate = new Date(reminder.startDate);
      reminderDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // If the time has already passed today, schedule for tomorrow
      const now = new Date();
      if (reminderDate <= now) {
        reminderDate.setDate(reminderDate.getDate() + 1);
      }

      const delay = reminderDate.getTime() - now.getTime();
      
      if (delay > 0) {
        const timeoutId = setTimeout(() => {
          this.showNotification(reminder, time);
          
          // Schedule recurring notification if it's a recurring reminder
          if (reminder.frequency && reminder.frequency !== 'once') {
            this.scheduleRecurringReminder(reminder, time);
          }
        }, delay);

        this.scheduledNotifications.set(`${reminderId}-${index}`, timeoutId);
      }
    });
  }

  scheduleRecurringReminder(reminder, time) {
    const reminderId = reminder.id;
    const [hours, minutes] = time.split(':');
    
    // Schedule for next day
    const nextReminder = new Date();
    nextReminder.setDate(nextReminder.getDate() + 1);
    nextReminder.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    const delay = nextReminder.getTime() - new Date().getTime();
    
    if (delay > 0) {
      const timeoutId = setTimeout(() => {
        this.showNotification(reminder, time);
        // Continue recurring
        this.scheduleRecurringReminder(reminder, time);
      }, delay);
      
      this.scheduledNotifications.set(`${reminderId}-${time}-recurring`, timeoutId);
    }
  }

  showNotification(reminder, time) {
    const notification = new Notification('MediGuide Reminder', {
      body: `Time to take ${reminder.medicineName || reminder.title} - ${reminder.dosage}`,
      icon: '/favicon.ico',
      tag: `reminder-${reminder.id}`,
      requireInteraction: true,
      actions: [
        {
          action: 'take',
          title: 'Mark as Taken'
        },
        {
          action: 'snooze',
          title: 'Snooze 15 min'
        }
      ]
    });

    // Handle notification actions
    notification.onclick = () => {
      window.focus();
      // You can add logic here to mark reminder as taken
    };

    notification.onaction = (event) => {
      if (event.action === 'take') {
        // Mark as taken logic
        console.log('Reminder marked as taken');
      } else if (event.action === 'snooze') {
        // Snooze logic
        this.snoozeReminder(reminder, time, 15);
      }
    };

    // Auto-close after 30 seconds
    setTimeout(() => {
      notification.close();
    }, 30000);
  }

  snoozeReminder(reminder, time, minutes) {
    const reminderId = reminder.id;
    const delay = minutes * 60 * 1000; // Convert to milliseconds
    
    const timeoutId = setTimeout(() => {
      this.showNotification(reminder, time);
    }, delay);
    
    this.scheduledNotifications.set(`${reminderId}-${time}-snooze`, timeoutId);
  }

  clearReminder(reminderId) {
    // Clear all scheduled notifications for this reminder
    for (const [key, timeoutId] of this.scheduledNotifications.entries()) {
      if (key.startsWith(reminderId)) {
        clearTimeout(timeoutId);
        this.scheduledNotifications.delete(key);
      }
    }
  }

  clearAllReminders() {
    for (const timeoutId of this.scheduledNotifications.values()) {
      clearTimeout(timeoutId);
    }
    this.scheduledNotifications.clear();
  }

  // Test notification
  sendTestNotification() {
    if (!this.isInitialized) {
      return false;
    }

    new Notification('MediGuide Test', {
      body: 'This is a test notification to verify your reminders will work!',
      icon: '/favicon.ico',
      requireInteraction: true
    });

    return true;
  }
}

export default new ReminderNotificationService();
