
import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import UserEditForm, { UserFormValues } from './UserEditForm';

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
}

interface UserEditDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUserUpdated: () => void;
}

const UserEditDialog: React.FC<UserEditDialogProps> = ({ 
  user, 
  open, 
  onOpenChange,
  onUserUpdated 
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) return null;

  const defaultValues: UserFormValues = {
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    role: user.role || '',
  };

  const handleSubmit = async (values: UserFormValues) => {
    setIsSubmitting(true);
    try {
      // Use RPC function to update user profile to avoid RLS infinite recursion
      const { error } = await supabase.rpc(
        'update_user_profile',
        { 
          user_id: user.id,
          first_name: values.first_name,
          last_name: values.last_name,
          email: values.email,
          role: values.role
        }
      );

      if (error) throw error;

      toast({
        title: 'User updated',
        description: 'User information has been successfully updated.',
      });
      
      onOpenChange(false);
      onUserUpdated();
    } catch (error: any) {
      console.error('Error updating user:', error);
      toast({
        title: 'Error updating user',
        description: error.message || 'Failed to update user',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>
            Update user information. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <UserEditForm 
          defaultValues={defaultValues} 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
};

export default UserEditDialog;
