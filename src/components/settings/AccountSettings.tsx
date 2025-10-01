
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
import { Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { useSettingsForm } from '@/hooks/useSettingsForm';

const AccountSettings: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, refreshUserProfile } = useAuth();
  const { formData, handleChange } = useSettingsForm();

  const handleSaveAccountSettings = async () => {
    setIsSubmitting(true);
    try {
      if (user) {
        // Use RPC function to update the profile
        const { error } = await supabase.rpc(
          'update_user_profile',
          { 
            user_id: user.id,
            first_name: formData.fullName.split(' ')[0] || '',
            last_name: formData.fullName.split(' ').slice(1).join(' ') || '',
            email: formData.email,
            role: user.role || 'staff'
          }
        );
          
        if (error) throw error;
        
        // Refresh user profile to get updated data
        await refreshUserProfile();
      }
      
      toast({
        title: "Account updated",
        description: "Your account information has been updated successfully."
      });
    } catch (error: any) {
      console.error('Error updating account:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update account. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Information</CardTitle>
        <CardDescription>Update your account details</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input 
            id="fullName" 
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            name="email"
            type="email" 
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Input id="role" value={user?.role} disabled />
        </div>
        {user?.hospital && (
          <div className="space-y-2">
            <Label htmlFor="hospital">Hospital</Label>
            <Input id="hospital" value={user.hospital} disabled />
          </div>
        )}
        
        <Button onClick={handleSaveAccountSettings} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : 'Save Changes'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AccountSettings;
