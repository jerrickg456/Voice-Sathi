import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'scheme' | 'application';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Sample notifications for new users
const INITIAL_NOTIFICATIONS: Omit<Notification, 'id' | 'createdAt' | 'read'>[] = [
  {
    title: 'Welcome to VoiceSathi!',
    message: 'Start exploring government schemes tailored for you. Use voice search for easy navigation.',
    type: 'info'
  },
  {
    title: 'New Scheme Alert',
    message: 'PM-KISAN Scheme: Get ₹6,000 per year for farming families. Check eligibility now!',
    type: 'scheme',
    actionUrl: '/scheme/pm-kisan',
    actionLabel: 'View Scheme'
  },
  {
    title: 'Complete Your Profile',
    message: 'Update your profile to get personalized scheme recommendations.',
    type: 'warning',
    actionUrl: '/dashboard',
    actionLabel: 'Update Profile'
  }
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Load notifications when user changes
  useEffect(() => {
    if (user) {
      const storedNotifications = localStorage.getItem(`voicesathi_notifications_${user.id}`);
      if (storedNotifications) {
        try {
          setNotifications(JSON.parse(storedNotifications));
        } catch (error) {
          // Initialize with default notifications
          initializeNotifications();
        }
      } else {
        // First time user - add initial notifications
        initializeNotifications();
      }
    } else {
      setNotifications([]);
    }
  }, [user]);

  const initializeNotifications = () => {
    const initialNotifs: Notification[] = INITIAL_NOTIFICATIONS.map((n, i) => ({
      ...n,
      id: `init-${i}-${Date.now()}`,
      createdAt: new Date(Date.now() - i * 86400000).toISOString(), // Spread across days
      read: false
    }));
    setNotifications(initialNotifs);
  };

  // Save notifications when they change
  useEffect(() => {
    if (user && notifications.length >= 0) {
      localStorage.setItem(`voicesathi_notifications_${user.id}`, JSON.stringify(notifications));
    }
  }, [notifications, user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAllNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
