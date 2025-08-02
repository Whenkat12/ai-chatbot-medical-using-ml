// Push Notification Service for Real Mobile Notifications
class PushNotificationService {
  constructor() {
    this.vapidPublicKey = 'BEl62iUYgUivxIkv69yViEuiBIa1HlVzPCLV6HC2a2BpJvXgsw8UabX8eqdDOrAch6mLVWCr8T4MQZ2MMmYxVQ';
    this.vapidPrivateKey = 'YOUR_VAPID_PRIVATE_KEY'; // This should be in backend
    this.registration = null;
    this.subscription = null;
  }

  // Initialize push notifications
  async initialize() {
    try {
      // Check if service worker is supported
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('Push notifications not supported');
        return false;
      }

      // Register service worker
      this.registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered for push notifications');

      // Request notification permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return false;
      }

      // Subscribe to push notifications
      await this.subscribeToPushNotifications();
      
      return true;
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
      return false;
    }
  }

  // Subscribe to push notifications
  async subscribeToPushNotifications() {
    try {
      // Get push subscription
      this.subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
      });

      console.log('Push subscription created:', this.subscription);

      // Send subscription to backend
      await this.sendSubscriptionToServer(this.subscription);
      
      return true;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      return false;
    }
  }

  // Send subscription to backend
  async sendSubscriptionToServer(subscription) {
    try {
      const response = await fetch('http://localhost:8000/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          userId: localStorage.getItem('userId')
        })
      });

      if (response.ok) {
        console.log('Push subscription sent to server');
        return true;
      } else {
        console.error('Failed to send subscription to server');
        return false;
      }
    } catch (error) {
      console.error('Error sending subscription to server:', error);
      return false;
    }
  }

  // Convert VAPID key to Uint8Array
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  // Send test push notification
  async sendTestNotification() {
    try {
      const response = await fetch('http://localhost:8000/api/push/send-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          title: 'MediGuide Test',
          body: 'This is a test push notification!',
          icon: '/favicon.ico'
        })
      });

      if (response.ok) {
        console.log('Test push notification sent');
        return true;
      } else {
        console.error('Failed to send test push notification');
        return false;
      }
    } catch (error) {
      console.error('Error sending test push notification:', error);
      return false;
    }
  }

  // Check if push notifications are supported and enabled
  isPushNotificationEnabled() {
    return 'serviceWorker' in navigator && 
           'PushManager' in window && 
           Notification.permission === 'granted' &&
           this.subscription !== null;
  }

  // Get push notification status
  getStatus() {
    return {
      supported: 'serviceWorker' in navigator && 'PushManager' in window,
      permission: Notification.permission,
      subscribed: this.subscription !== null,
      serviceWorkerRegistered: !!this.registration
    };
  }
}

// Create singleton instance
const pushNotificationService = new PushNotificationService();

export default pushNotificationService; 