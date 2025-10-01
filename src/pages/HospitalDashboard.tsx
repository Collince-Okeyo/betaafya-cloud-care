import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth";
import { toast } from "@/hooks/use-toast";
import HospitalRegistration from "@/components/HospitalRegistration";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users, CreditCard, BarChart4, ArrowLeftRight } from "lucide-react";
import { fetchHospitalById } from "@/context/auth/utils/hospitalUtils";
import HospitalDashboardHeader from "@/components/hospital/HospitalDashboardHeader";
import HospitalDashboardContent from "@/components/hospital/HospitalDashboardContent";
import { Hospital } from "@/components/hospital/HospitalTypes";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import ReferralSetup from "@/components/referral/ReferralSetup";
import { useQuery } from '@tanstack/react-query';

export const HospitalDashboard = () => {
  const { user, refreshUserProfile } = useAuth();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [noHospital, setNoHospital] = useState(false);
  const [checkedHospital, setCheckedHospital] = useState(false);
  
  const canManageReferrals = user?.role === 'admin' || user?.role === 'doctor';

  const { data: hospitalData, error: hospitalError } = useQuery({
    queryKey: ['hospital', user?.hospital_id],
    queryFn: async () => {
      if (!user?.hospital_id) throw new Error('No hospital ID found');
      
      const { data, error } = await supabase
        .from('hospitals')
        .select('*')
        .eq('id', user.hospital_id)
        .single();
      
      if (error) throw error;
      return data as Hospital;
    },
    enabled: !!user?.hospital_id,
  });

  const fetchHospital = async () => {
    if (!user?.id) {
      console.log("No user ID found, can't fetch hospital");
      setIsLoading(false);
      setCheckedHospital(true);
      setNoHospital(true);
      return;
    }
    
    try {
      console.log("Fetching hospital for user:", user.id);
      const { data: profileData, error: profileError } = await supabase.rpc(
        "get_profile_by_id",
        { user_id: user.id }
      );
      
      if (profileError) {
        console.error("Error fetching profile:", profileError);
        setIsLoading(false);
        setCheckedHospital(true);
        setNoHospital(true);
        return;
      }
      
      console.log("Profile data retrieved:", profileData);
      
      if (
        profileData &&
        Array.isArray(profileData) &&
        profileData.length > 0 &&
        profileData[0].hospital_id &&
        typeof profileData[0].hospital_id === "string"
      ) {
        console.log("Fetching hospital with ID:", profileData[0].hospital_id);
        try {
          const data = await fetchHospitalById(profileData[0].hospital_id);
          console.log("Hospital data received:", data);
          if (data) {
            setHospital(data);
            setNoHospital(false);
          } else {
            console.log("No hospital data found, setting noHospital to true");
            setNoHospital(true);
          }
        } catch (error) {
          console.error("Error fetching hospital:", error);
          toast({
            title: "Failed to load hospital data",
            description: "Please try refreshing the page.",
            variant: "destructive",
          });
          setNoHospital(true);
        } finally {
          setIsLoading(false);
          setCheckedHospital(true);
        }
      } else {
        console.log("No valid hospital_id found for user, setting noHospital to true");
        setNoHospital(true);
        setIsLoading(false);
        setCheckedHospital(true);
      }
    } catch (err) {
      console.error("Error in fetchHospital:", err);
      setIsLoading(false);
      setCheckedHospital(true);
      setNoHospital(true);
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      console.log("Initializing hospital dashboard with user:", user);
      setIsLoading(true);

      if (user) {
        if (!user.hospital_id) {
          try {
            console.log("User has no hospital_id, refreshing profile");
            setIsRefreshing(true);
            await refreshUserProfile();
            setIsRefreshing(false);
          } catch (error) {
            console.error("Error refreshing user profile:", error);
            setIsRefreshing(false);
            setNoHospital(true);
            setCheckedHospital(true);
            setIsLoading(false);
            return;
          }
        }

        await fetchHospital();
      } else {
        console.log("No user, setting noHospital to true");
        setNoHospital(true);
        setIsLoading(false);
        setCheckedHospital(true);
      }
    };

    initializeData();
  }, [user?.id]);

  const handleRegistrationSuccess = async () => {
    setIsRefreshing(true);
    try {
      await refreshUserProfile();
      await fetchHospital();
      toast({
        title: "Hospital registered successfully",
        description: "Your hospital dashboard is now available.",
      });
    } catch (error) {
      console.error("Error after registration:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  console.log("Render state:", { 
    isLoading, 
    isRefreshing, 
    noHospital, 
    checkedHospital, 
    hasHospital: !!hospital,
    userHasHospitalId: !!user?.hospital_id
  });

  if (isLoading || isRefreshing) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-64 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (checkedHospital && noHospital) {
    console.log("Rendering hospital registration form");
    return (
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Hospital Registration</h1>
        <HospitalRegistration onRegistrationSuccess={handleRegistrationSuccess} />
      </div>
    );
  }

  console.log("Rendering hospital dashboard with hospital:", hospital);
  return (
    <div className="space-y-6">
      <HospitalDashboardHeader hospital={hospital} onUpdate={fetchHospital} />

      <Tabs defaultValue="overview">
        <div className="relative">
          <TabsList className="w-full flex flex-col sm:flex-row h-auto sm:h-10 items-stretch sm:items-center justify-start space-y-1 sm:space-y-0 sm:space-x-1 bg-muted p-1 text-muted-foreground">
            <TabsTrigger value="overview" className="flex items-center justify-start sm:justify-center py-2 sm:py-0">
              <Building2 className="h-4 w-4 mr-2" />
              Hospital Overview
            </TabsTrigger>
            <TabsTrigger value="staff" className="flex items-center justify-start sm:justify-center py-2 sm:py-0">
              <Users className="h-4 w-4 mr-2" />
              Staff Management
            </TabsTrigger>
            {canManageReferrals && (
              <TabsTrigger value="referrals" className="flex items-center justify-start sm:justify-center py-2 sm:py-0">
                <ArrowLeftRight className="h-4 w-4 mr-2" />
                Referrals Management
              </TabsTrigger>
            )}
            <TabsTrigger value="payments" className="flex items-center justify-start sm:justify-center py-2 sm:py-0">
              <CreditCard className="h-4 w-4 mr-2" />
              Payment Transactions
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex items-center justify-start sm:justify-center py-2 sm:py-0">
              <BarChart4 className="h-4 w-4 mr-2" />
              Financial Analytics
            </TabsTrigger>
          </TabsList>
        </div>

        <HospitalDashboardContent hospital={hospital} user={user} />
      </Tabs>
    </div>
  );
};
