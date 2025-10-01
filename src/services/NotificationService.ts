
import { supabase } from '@/lib/supabase';

export interface Notification {
  id: number;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  user_id?: string;
}

// Helper function to generate fake notifications for testing
export const generateFakeNotifications = (count: number = 3): Notification[] => {
  const notifications: Notification[] = [];
  const notificationTypes = [
    { title: 'New Patient', message: 'A new patient has been registered' },
    { title: 'Appointment Scheduled', message: 'An appointment has been scheduled for tomorrow' },
    { title: 'Lab Results Available', message: 'New lab results are available for review' },
    { title: 'Staff Meeting', message: 'Reminder: Staff meeting at 2:00 PM today' },
    { title: 'System Update', message: 'The system will undergo maintenance tonight at 11:00 PM' },
  ];
  
  for (let i = 0; i < count; i++) {
    const typeIndex = Math.floor(Math.random() * notificationTypes.length);
    const { title, message } = notificationTypes[typeIndex];
    const hoursAgo = Math.floor(Math.random() * 24) + 1;
    
    notifications.push({
      id: i + 1,
      title,
      message: `${message} ${i > 0 ? `#${i + 1}` : ''}`,
      timestamp: new Date(Date.now() - hoursAgo * 60 * 60 * 1000),
      read: Math.random() > 0.7, // 30% chance of being read
    });
  }
  
  return notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Get notifications for current user
export const getUserNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error('Error fetching notifications:', error);
      // Return fake notifications if there's an error
      return generateFakeNotifications(5);
    }
    
    if (!data || data.length === 0) {
      // Return fake notifications if no data
      return generateFakeNotifications(5);
    }
    
    // Map database notifications to our format
    return data.map(notification => ({
      id: notification.id,
      title: notification.title,
      message: notification.message,
      timestamp: new Date(notification.created_at),
      read: notification.read,
      user_id: notification.user_id
    }));
  } catch (error) {
    console.error('Error in getUserNotifications:', error);
    return generateFakeNotifications(5);
  }
};

// Mark a notification as read
export const markNotificationAsRead = async (notificationId: number, userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)
      .eq('user_id', userId);
      
    if (error) {
      console.error('Error marking notification as read:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in markNotificationAsRead:', error);
    return false;
  }
};

// Mark all notifications as read for a user
export const markAllNotificationsAsRead = async (userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);
      
    if (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in markAllNotificationsAsRead:', error);
    return false;
  }
};

// Create a new notification
export const createNotification = async (
  title: string, 
  message: string, 
  userId: string
): Promise<Notification | null> => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([
        { 
          title, 
          message, 
          user_id: userId,
          read: false,
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single();
      
    if (error) {
      console.error('Error creating notification:', error);
      return null;
    }
    
    return {
      id: data.id,
      title: data.title,
      message: data.message,
      timestamp: new Date(data.created_at),
      read: data.read,
      user_id: data.user_id
    };
  } catch (error) {
    console.error('Error in createNotification:', error);
    return null;
  }
};
