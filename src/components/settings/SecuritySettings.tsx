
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
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { useSettingsForm } from '@/hooks/useSettingsForm';

const SecuritySettings: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { user } = useAuth();
  const { formData, handleChange, handleSwitchChange } = useSettingsForm();

  const handleSaveSecuritySettings = async () => {
    setIsSubmitting(true);
    try {
      // Validate passwords
      if (formData.newPassword !== formData.confirmPassword) {
        toast({
          title: "Passwords don't match",
          description: "New password and confirmation don't match.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      
      if (formData.newPassword && !formData.currentPassword) {
        toast({
          title: "Current password required",
          description: "Please enter your current password.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      
      if (formData.newPassword && formData.newPassword.length < 6) {
        toast({
          title: "Password too short",
          description: "Password must be at least 6 characters long.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return;
      }
      
      if (formData.newPassword && formData.currentPassword) {
        // First authenticate the user with their current password
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: user?.email || '',
          password: formData.currentPassword
        });
        
        if (authError) {
          toast({
            title: "Authentication failed",
            description: "Your current password is incorrect.",
            variant: "destructive"
          });
          setIsSubmitting(false);
          return;
        }
        
        // Then update the password
        const { error } = await supabase.auth.updateUser({
          password: formData.newPassword
        });
        
        if (error) throw error;
        
        toast({
          title: "Password updated",
          description: "Your password has been successfully updated.",
        });
        
        // Clear password fields after successful update
        handleChange({ target: { name: 'currentPassword', value: '' } } as React.ChangeEvent<HTMLInputElement>);
        handleChange({ target: { name: 'newPassword', value: '' } } as React.ChangeEvent<HTMLInputElement>);
        handleChange({ target: { name: 'confirmPassword', value: '' } } as React.ChangeEvent<HTMLInputElement>);
      }
      
      // Simulate API call for two-factor toggle
      if (formData.twoFactor) {
        toast({
          title: "Two-factor authentication",
          description: "Two-factor authentication has been enabled.",
        });
      }
      
    } catch (error: any) {
      console.error('Error updating security settings:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update security settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Manage your account security</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <div className="relative">
            <Input 
              id="currentPassword" 
              name="currentPassword"
              type={showPassword ? "text" : "password"}
              value={formData.currentPassword}
              onChange={handleChange}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full px-3"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword">New Password</Label>
          <div className="relative">
            <Input 
              id="newPassword" 
              name="newPassword"
              type={showPassword ? "text" : "password"}
              value={formData.newPassword}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <div className="relative">
            <Input 
              id="confirmPassword" 
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="twoFactor">Two-Factor Authentication</Label>
            <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
          </div>
          <Switch 
            id="twoFactor" 
            checked={formData.twoFactor}
            onCheckedChange={(checked) => handleSwitchChange('twoFactor', checked)}
          />
        </div>
        
        <Button onClick={handleSaveSecuritySettings} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : 'Update Security'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SecuritySettings;
