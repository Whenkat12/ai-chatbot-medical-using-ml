// Service Worker for MediGuide Notifications
const CACHE_NAME = 'mediguide-v1';
const NOTIFICATION_TAG = 'mediguide-reminder';

self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll([
          '/',
          '/static/js/bundle.js',
          '/static/css/main.css'
        ]);
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Handle push notifications
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);
  
  let notificationData;
  
  if (event.data) {
    try {
      notificationData = event.data.json();
    } catch (error) {
      console.error('Error parsing push data:', error);
      notificationData = {
        title: 'MediGuide Reminder',
        body: 'Time for your medication!'
      };
    }
  } else {
    notificationData = {
      title: 'MediGuide Reminder',
      body: 'Time for your medication!'
    };
  }

  const options = {
    body: notificationData.body || 'Time for your medication!',
    icon: notificationData.icon || '/favicon.ico',
    badge: notificationData.badge || '/favicon.ico',
    tag: notificationData.tag || NOTIFICATION_TAG,
    requireInteraction: true,
    actions: notificationData.actions || [
      {
        action: 'take',
        title: 'Take Now',
        icon: '/favicon.ico'
      },
      {
        action: 'snooze',
        title: 'Snooze 15min',
        icon: '/favicon.ico'
      }
    ],
    data: notificationData.data || {
      reminderId: notificationData.reminderId,
      medicineName: notificationData.medicineName,
      dosage: notificationData.dosage,
      notes: notificationData.notes
    }
  };

  event.waitUntil(
    self.registration.showNotification(notificationData.title || 'MediGuide Reminder', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();
  
  if (event.action === 'take') {
    // Mark as taken
    event.waitUntil(
      fetch('/api/reminders/mark-taken', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reminderId: event.notification.data.reminderId
        })
      })
    );
  } else if (event.action === 'snooze') {
    // Snooze for 15 minutes
    event.waitUntil(
      fetch('/api/reminders/snooze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reminderId: event.notification.data.reminderId,
          snoozeMinutes: 15
        })
      })
    );
  }
  
  // Open the app
  event.waitUntil(
    clients.openWindow('/reminders')
  );
});

// Handle background sync for offline reminders
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync-reminders') {
    event.waitUntil(syncReminders());
  }
});

async function syncReminders() {
  try {
    const response = await fetch('/api/reminders/sync');
    if (response.ok) {
      console.log('Reminders synced successfully');
    }
  } catch (error) {
    console.error('Failed to sync reminders:', error);
  }
}

// Handle periodic background sync
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-reminders') {
    event.waitUntil(checkReminders());
  }
});

async function checkReminders() {
  try {
    const response = await fetch('/api/reminders/check-due');
    if (response.ok) {
      const dueReminders = await response.json();
      dueReminders.forEach(reminder => {
        self.registration.showNotification('MediGuide Reminder', {
          body: `Time to take ${reminder.medicineName}: ${reminder.dosage}`,
          icon: '/favicon.ico',
          tag: `reminder-${reminder.id}`,
          requireInteraction: true
        });
      });
    }
  } catch (error) {
    console.error('Failed to check reminders:', error);
  }
} 