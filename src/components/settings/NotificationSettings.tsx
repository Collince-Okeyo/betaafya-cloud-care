
import React, { useState } from 'react';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useSettingsForm } from '@/hooks/useSettingsForm';

const NotificationSettings: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { formData, handleSwitchChange } = useSettingsForm();

  const handleSaveNotificationSettings = async () => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast({
        title: "Notification preferences saved",
        description: "Your notification preferences have been updated successfully."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification preferences. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Preferences</CardTitle>
        <CardDescription>Manage how you receive notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emailNotifications">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive updates via email</p>
            </div>
            <Switch 
              id="emailNotifications" 
              checked={formData.emailNotifications}
              onCheckedChange={(checked) => handleSwitchChange('emailNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="appNotifications">In-App Notifications</Label>
              <p className="text-sm text-muted-foreground">Show notifications in the application</p>
            </div>
            <Switch 
              id="appNotifications" 
              checked={formData.appNotifications}
              onCheckedChange={(checked) => handleSwitchChange('appNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="appointmentReminders">Appointment Reminders</Label>
              <p className="text-sm text-muted-foreground">Get reminders for upcoming appointments</p>
            </div>
            <Switch 
              id="appointmentReminders" 
              checked={formData.appointmentReminders}
              onCheckedChange={(checked) => handleSwitchChange('appointmentReminders', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="systemUpdates">System Updates</Label>
              <p className="text-sm text-muted-foreground">Be notified about system updates and maintenance</p>
            </div>
            <Switch 
              id="systemUpdates" 
              checked={formData.systemUpdates}
              onCheckedChange={(checked) => handleSwitchChange('systemUpdates', checked)}
            />
          </div>
        </div>
        
        <Button onClick={handleSaveNotificationSettings} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : 'Save Preferences'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
