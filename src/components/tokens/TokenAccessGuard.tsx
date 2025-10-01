import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { TokenService } from '@/services/TokenService';
import { useAuth } from '@/context/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

export const TokenAccessGuard = () => {
  const [hasValidToken, setHasValidToken] = useState<boolean | null>(null);
  const { isAuthenticated, user, isLoading } = useAuth();
  const location = useLocation();
  
  useEffect(() => {
    const checkTokenValidity = async () => {
      if (isAuthenticated && user) {
        const isValid = await TokenService.hasValidToken();
        setHasValidToken(isValid);
        
        // Show a toast notification if token is invalid and we're not already on the token renewal page
        if (!isValid && !location.pathname.includes('/token-renewal') && user?.role !== 'admin') {
          toast({
            title: "Token Expired",
            description: "Your subscription token has expired. Please contact your hospital admin to renew it.",
            variant: "destructive",
            duration: 7000,
          });
        }
      } else {
        setHasValidToken(false);
      }
    };
    
    checkTokenValidity();
  }, [isAuthenticated, user, location.pathname]);
  
  // If authentication is still loading, show a skeleton/loading state
  if (isLoading || hasValidToken === null) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full">
        <div className="space-y-2 w-[400px]">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-40 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[80%]" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }
  
  const isAdmin = user?.role === 'admin';
  const isOnLanding = location.pathname === '/';
  const isOnNoToken = location.pathname === '/no-token';
  const isOnTokenRenewal = location.pathname === '/token-renewal';
  
  // If user is authenticated but doesn't have a valid token and is not an admin
  if (!hasValidToken && isAuthenticated && !isAdmin && !isOnLanding && !isOnNoToken && !isOnTokenRenewal) {
    // Redirect non-admins to the no-token page
    return <Navigate to="/no-token" replace />;
  }
  
  // Allow access if token is valid or if user is admin
  return <Outlet />;
};

export default TokenAccessGuard;
