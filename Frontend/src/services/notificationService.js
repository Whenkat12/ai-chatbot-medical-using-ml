// Notification Service for MediGuide
class NotificationService {
  constructor() {
    this.isSupported = 'Notification' in window;
    this.permission = this.isSupported ? Notification.permission : 'denied';
    this.registration = null;
  }

  // Request notification permission
  async requestPermission() {
    if (!this.isSupported) {
      console.warn('Notifications not supported in this browser');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    try {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  // Register service worker
  async registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Worker not supported');
      return false;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', this.registration);
      
      // Listen for service worker updates
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log('New service worker available');
          }
        });
      });

      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  // Send immediate notification
  async sendNotification(title, options = {}) {
    if (!this.isSupported || this.permission !== 'granted') {
      console.warn('Notifications not available');
      return false;
    }

    try {
      const notification = new Notification(title, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        requireInteraction: true,
        ...options
      });

      // Handle notification click
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      return true;
    } catch (error) {
      console.error('Error sending notification:', error);
      return false;
    }
  }

  // Schedule notification for specific time
  scheduleNotification(reminder) {
    const now = new Date();
    const reminderTime = new Date(reminder.time);
    const timeUntilReminder = reminderTime.getTime() - now.getTime();

    if (timeUntilReminder > 0) {
      setTimeout(() => {
        this.sendNotification('MediGuide Reminder', {
          body: `Time to take ${reminder.medicineName}: ${reminder.dosage}`,
          tag: `reminder-${reminder.id}`,
          data: {
            reminderId: reminder.id,
            medicineName: reminder.medicineName,
            dosage: reminder.dosage,
            notes: reminder.notes
          },
          actions: [
            {
              action: 'take',
              title: 'Take Now'
            },
            {
              action: 'snooze',
              title: 'Snooze 15min'
            }
          ]
        });
      }, timeUntilReminder);
    }
  }

  // Schedule recurring notifications
  scheduleRecurringNotification(reminder) {
    const times = reminder.times || [];
    const startDate = new Date(reminder.startDate);
    const endDate = reminder.endDate ? new Date(reminder.endDate) : null;

    times.forEach(time => {
      const [hours, minutes] = time.split(':');
      
      // Schedule for today
      const today = new Date();
      today.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      if (today > new Date()) {
        this.scheduleNotification({
          ...reminder,
          time: today.toISOString()
        });
      }

      // Schedule for future days if within date range
      if (endDate) {
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
          const reminderTime = new Date(currentDate);
          reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          
          if (reminderTime > new Date()) {
            this.scheduleNotification({
              ...reminder,
              time: reminderTime.toISOString()
            });
          }
          
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }
    });
  }

  // Send push notification via service worker
  async sendPushNotification(data) {
    if (!this.registration) {
      console.warn('Service Worker not registered');
      return false;
    }

    try {
      await this.registration.showNotification('MediGuide Reminder', {
        body: data.body || 'Time for your medication!',
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'mediguide-reminder',
        requireInteraction: true,
        actions: [
          {
            action: 'take',
            title: 'Take Now'
          },
          {
            action: 'snooze',
            title: 'Snooze 15min'
          }
        ],
        data: data
      });
      return true;
    } catch (error) {
      console.error('Error sending push notification:', error);
      return false;
    }
  }

  // Initialize notification service
  async initialize() {
    const permissionGranted = await this.requestPermission();
    if (permissionGranted) {
      await this.registerServiceWorker();
      console.log('Notification service initialized successfully');
      return true;
    } else {
      console.warn('Notification permission denied');
      return false;
    }
  }

  // Check if notifications are supported and enabled
  isNotificationEnabled() {
    return this.isSupported && this.permission === 'granted';
  }

  // Get notification status
  getStatus() {
    return {
      supported: this.isSupported,
      permission: this.permission,
      serviceWorkerRegistered: !!this.registration
    };
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService; 