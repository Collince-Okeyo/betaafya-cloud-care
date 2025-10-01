
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import HospitalRegistration from '@/components/HospitalRegistration'; 
import StaffInvitation from '@/components/StaffInvitation';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';
import SupabaseSetup from '@/components/SupabaseSetup';

const Setup: React.FC = () => {
  const { user } = useAuth();
  const [hasHospital, setHasHospital] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const checkHospital = async () => {
      if (user?.id) {
        try {
          setIsLoading(true);
          
          // Use the RPC to get hospital ID
          const { data: hospitalId, error } = await supabase.rpc(
            'get_user_hospital_id',
            { user_id: user.id }
          );
          
          if (error) throw error;
          
          setHasHospital(!!hospitalId);
        } catch (error) {
          console.error('Error checking hospital:', error);
          setHasHospital(false);
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
        setHasHospital(false);
      }
    };
    
    checkHospital();
  }, [user]);
  
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-screen-xl mx-auto">
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link to="/" className="flex items-center">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">System Setup</h1>
            <p className="text-muted-foreground mt-1">
              Configure your BetaAfya system with the necessary service
              connections.
            </p>
          </div>

          <SupabaseSetup />

          {user?.role === "admin" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {!hasHospital && <HospitalRegistration />}
              {hasHospital && <StaffInvitation />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Setup;
