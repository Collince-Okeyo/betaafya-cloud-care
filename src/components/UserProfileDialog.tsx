
import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { UserData } from '@/context/auth/types';
import { Mail, Phone, User, Building, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface UserProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserData | null;
}

const UserProfileDialog: React.FC<UserProfileDialogProps> = ({ 
  open, 
  onOpenChange,
  user 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    if (user && open) {
      // Load profile data when user or dialog opens
      loadUserProfile();
    }
  }, [user, open]);

  const loadUserProfile = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Use the secure RPC function to get profile data
      const { data, error } = await supabase.rpc(
        'get_profile_with_details',
        { user_id: user.id }
      );
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        const profile = data[0];
        setFormData({
          firstName: profile.first_name || "",
          lastName: profile.last_name || "",
          email: profile.email || "",
          phone: profile.phone || "+254 567 987 6543", // Default if not found
          address: profile.address || "123 Medical Street, Hospital District", // Default if not found
        });
      } else {
        // Set defaults from user object if available
        setFormData({
          firstName: user.name?.split(' ')[0] || "",
          lastName: user.name?.split(' ')[1] || "",
          email: user.email || "",
          phone: "+254 567 987 6543", // Example data
          address: "123 Medical Street, Hospital District", // Example data
        });
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      // Set defaults from user object if available
      setFormData({
        firstName: user.name?.split(' ')[0] || "",
        lastName: user.name?.split(' ')[1] || "",
        email: user.email || "",
        phone: "+254 567 987 6543", // Example data
        address: "123 Medical Street, Hospital District", // Example data
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Use our new RPC function to update profile safely
      const { error } = await supabase.rpc(
        'update_profile_safely',
        {
          user_id: user.id,
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address
        }
      );
        
      if (error) throw error;
      
      toast({
        title: 'Profile updated',
        description: 'Your profile information has been updated successfully.',
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Update failed',
        description: 'There was a problem updating your profile.',
        variant: 'destructive'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Profile' : 'User Profile'}</DialogTitle>
          <DialogDescription>
            View or update your profile information.
          </DialogDescription>
        </DialogHeader>
        
        {isLoading ? (
          <div className="py-8 flex justify-center items-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input 
                id="firstName" 
                name="firstName" 
                value={formData.firstName} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input 
                id="lastName" 
                name="lastName" 
                value={formData.lastName} 
                onChange={handleChange} 
                required 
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
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input 
                id="phone" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                name="address" 
                value={formData.address} 
                onChange={handleChange} 
              />
            </div>
            
            <DialogFooter className="pt-4">
              <Button variant="outline" type="button" onClick={() => setIsEditing(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div className="pt-4 space-y-4">
            <div className="flex flex-col items-center pb-4">
              <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <User className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-lg font-medium">{formData.firstName} {formData.lastName}</h3>
              <p className="text-sm text-muted-foreground">{user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'User'}</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="text-sm">{formData.email}</span>
              </div>
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="text-sm">{formData.phone}</span>
              </div>
              {user.hospital && (
                <div className="flex items-center">
                  <Building className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span className="text-sm">{user.hospital}</span>
                </div>
              )}
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="text-sm">{formData.address}</span>
              </div>
            </div>
            
            <DialogFooter className="pt-4">
              <Button onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UserProfileDialog;
