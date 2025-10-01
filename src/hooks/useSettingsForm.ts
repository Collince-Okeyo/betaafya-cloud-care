
import { useState, useEffect, ChangeEvent } from 'react';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme/ThemeContext';

interface SettingsFormData {
  fullName: string;
  email: string;
  language: string;
  timezone: string;
  darkMode: boolean;
  emailNotifications: boolean;
  appNotifications: boolean;
  appointmentReminders: boolean;
  systemUpdates: boolean;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  twoFactor: boolean;
}

export const useSettingsForm = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [formData, setFormData] = useState<SettingsFormData>({
    fullName: user?.name || '',
    email: user?.email || '',
    language: 'en',
    timezone: 'UTC',
    darkMode: theme === 'dark',
    emailNotifications: true,
    appNotifications: true,
    appointmentReminders: true,
    systemUpdates: true,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: false
  });
  
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      darkMode: theme === 'dark',
      fullName: user?.name || '',
      email: user?.email || ''
    }));
  }, [theme, user]);
  
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
    
    // Immediately toggle theme if darkMode switch is changed
    if (name === 'darkMode') {
      toggleTheme();
    }
  };
  
  return {
    formData,
    setFormData,
    handleChange,
    handleSwitchChange
  };
};
