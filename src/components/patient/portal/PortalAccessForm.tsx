
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Define the schema for creating portal access
const createPortalSchema = z.object({
  username: z.string().min(3, { message: 'Username must be at least 3 characters' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
});

// Define the schema for updating portal access
const updatePortalSchema = z.object({
  reset_password: z.boolean().default(false),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  locked: z.boolean().optional(),
}).refine(data => !data.reset_password || (data.reset_password && data.password), {
  message: "New password is required when resetting password",
  path: ["password"],
});

interface PortalAccessFormProps {
  onSubmit: (values: any) => void;
  isPending: boolean;
  existingAccess?: any;
  patientEmail?: string;
}

const PortalAccessForm: React.FC<PortalAccessFormProps> = ({ 
  onSubmit, 
  isPending,
  existingAccess,
  patientEmail
}) => {
  const isUpdating = !!existingAccess;
  
  // Use the appropriate schema based on whether we're creating or updating
  const formSchema = isUpdating ? updatePortalSchema : createPortalSchema;
  
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: isUpdating 
      ? {
          reset_password: false,
          status: existingAccess.activation_status,
          locked: existingAccess.locked,
        } 
      : {
          username: '',
          password: '',
        },
  });

  // Watch for reset_password to conditionally show the password field
  const resetPassword = form.watch('reset_password');

  const handleSubmit = (values: any) => {
    onSubmit(values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        {!patientEmail && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No email address is available for this patient. 
              They will need to be informed of their portal credentials manually.
            </AlertDescription>
          </Alert>
        )}
        
        {isUpdating ? (
          // Update form fields
          <>
            <div className="mb-4">
              <p className="text-sm font-medium">Username: <span className="font-normal">{existingAccess.username}</span></p>
              <p className="text-sm font-medium">Current status: <span className="font-normal">{existingAccess.activation_status}</span></p>
            </div>
            
            <FormField
              control={form.control}
              name="reset_password"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Reset password</FormLabel>
                    <FormDescription>
                      This will generate a new password for the patient
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
            
            {resetPassword && (
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        {...field} 
                        placeholder="Enter new password" 
                      />
                    </FormControl>
                    <FormDescription>
                      The patient will be required to change this on first login
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="locked"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Lock account</FormLabel>
                    <FormDescription>
                      Prevent the patient from logging in
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </>
        ) : (
          // Create form fields
          <>
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter username" />
                  </FormControl>
                  <FormDescription>
                    The username the patient will use to log in
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input 
                      type="text" 
                      {...field} 
                      placeholder="Enter temporary password"
                    />
                  </FormControl>
                  <FormDescription>
                    The patient will be required to change this on first login
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isUpdating ? 'Updating...' : 'Creating...'}
              </>
            ) : isUpdating ? 'Update Account' : 'Create Account'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default PortalAccessForm;
