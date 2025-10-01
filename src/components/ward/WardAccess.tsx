
import React from 'react';
import { useAuth } from '@/context/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface WardAccessProps {
  children: React.ReactNode;
  requiresAdminAccess?: boolean;
}

const WardAccess: React.FC<WardAccessProps> = ({ children, requiresAdminAccess = false }) => {
  const { user } = useAuth();
  
  // Base access for ward management - admins, doctors, and nurses
  const hasBaseAccess = user && ['admin', 'doctor', 'nurse'].includes(user.role);
  
  // Check if the functionality requires admin access
  const hasAccess = requiresAdminAccess 
    ? user && user.role === 'admin'
    : hasBaseAccess;
  
  if (!hasAccess) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>
          {requiresAdminAccess
            ? "You don't have permission to access this admin functionality. Only administrators can access this feature."
            : "You don't have permission to access the ward management system. Only administrators, doctors, and nurses can access this feature."
          }
        </AlertDescription>
      </Alert>
    );
  }
  
  return <>{children}</>;
};

export default WardAccess;
