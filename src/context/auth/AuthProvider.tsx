import React, { createContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { AuthContextType, UserData } from './types';
import { 
  loginUser, 
  logoutUser, 
  createNewUser, 
  inviteStaff, 
  createNewHospital,
  fetchUserProfile,
  resetPassword
} from './utils';
import { toast } from '@/hooks/use-toast';
import { TokenService } from '@/services/TokenService';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCheckedSession, setHasCheckedSession] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Function to check and update expired tokens
  const checkExpiredTokens = async (userData: UserData) => {
    try {
      // Only check for expired tokens if user is an admin
      if (userData.role === 'admin') {
        console.log('Admin logged in, checking for expired tokens...');
        const result = await TokenService.checkAndUpdateExpiredTokens();
        if (result.success && result.expiredCount > 0) {
          console.log(`Updated ${result.expiredCount} expired tokens`);
        }
      }
    } catch (error) {
      console.error('Error checking expired tokens:', error);
      // Don't throw error here as it shouldn't prevent login
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        // console.log('Initial session check:', session);

        if (session) {
          setSession(session);
          try {
            const userData = await fetchUserProfile(session.user.id);
            if (userData) {
              // console.log("Initial user data:", userData);
              setUser(userData);
              // Check for expired tokens on initial load for admins
              await checkExpiredTokens(userData);
            } else {
              // Create minimal user data from session
              const minimalUserData: UserData = {
                id: session.user.id,
                name: session.user.email?.split("@")[0] || "User",
                email: session.user.email || "",
                role: session.user.user_metadata?.role || "staff",
                hospital: null,
                hospital_id: null,
              };
              console.log(
                "Using minimal user data (initial):",
                minimalUserData
              );
              setUser(minimalUserData);
            }
          } catch (error) {
            console.error("Error fetching initial user data:", error);
            // Create minimal user data from session to prevent authentication loss
            const minimalUserData: UserData = {
              id: session.user.id,
              name: session.user.email?.split("@")[0] || "User",
              email: session.user.email || "",
              role: session.user.user_metadata?.role || "staff",
              hospital: null,
              hospital_id: null,
            };
            console.log(
              "Using minimal user data after error (initial):",
              minimalUserData
            );
            setUser(minimalUserData);
          }
        }
      } catch (error) {
        console.error("Error during initial auth check:", error);
      } finally {
        setIsLoading(false);
        setHasCheckedSession(true);
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    if (!hasCheckedSession) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      // console.log('Auth state changed:', event, session);

      if (session) {
        setSession(session);

        if (!user || user.id !== session.user.id) {
          setIsLoading(true);
          try {
            const userData = await fetchUserProfile(session.user.id);
            if (userData) {
              console.log("User data fetched:", userData);
              setUser(userData);
              // Check for expired tokens when user logs in
              await checkExpiredTokens(userData);
            } else {
              const minimalUserData: UserData = {
                id: session.user.id,
                name: session.user.email?.split("@")[0] || "User",
                email: session.user.email || "",
                role: session.user.user_metadata?.role || "staff",
                hospital: null,
                hospital_id: null,
              };
              console.log("Using minimal user data:", minimalUserData);
              setUser(minimalUserData);
            }
          } catch (error) {
            console.error("Error fetching user data:", error);
            const minimalUserData: UserData = {
              id: session.user.id,
              name: session.user.email?.split("@")[0] || "User",
              email: session.user.email || "",
              role: session.user.user_metadata?.role || "staff",
              hospital: null,
              hospital_id: null,
            };
            console.log(
              "Using minimal user data after error:",
              minimalUserData
            );
            setUser(minimalUserData);

            toast({
              title: "Warning",
              description:
                "Some user data could not be loaded. Limited functionality may be available.",
              variant: "destructive",
            });
          } finally {
            setIsLoading(false);
          }
        }
      } else {
        if (user) {
          setUser(null);
          setSession(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [hasCheckedSession, user]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await loginUser(email, password);

      console.log("Login successful, returning data:", result);
      return result;
    } catch (error) {
      console.error("Login error in context:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await logoutUser();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Error",
        description: "Failed to log out",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createUser = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: string,
    hospitalId?: string
  ) => {
    setIsLoading(true);
    try {
      await createNewUser(
        email,
        password,
        firstName,
        lastName,
        role,
        hospitalId
      );
    } finally {
      setIsLoading(false);
    }
  };

  const requestPasswordReset = async (email: string) => {
    setIsLoading(true);
    try {
      await resetPassword(email);
    } finally {
      setIsLoading(false);
    }
  };

  const inviteStaffMember = async (
    firstName: string,
    lastName: string,
    email: string,
    role: string,
    hospitalId: string
  ) => {
    if (!user) {
      throw new Error("You must be logged in to invite staff members");
    }
    return inviteStaff(firstName, lastName, email, role, hospitalId, user.id);
  };

  const refreshUserProfile = async () => {
    if (session) {
      try {
        const updatedUserData = await fetchUserProfile(session.user.id);
        if (updatedUserData) {
          setUser(updatedUserData);
        }
      } catch (error) {
        console.error("Error refreshing user profile:", error);
      }
    }
  };

  const createHospital = async (
    name: string, 
    address: string, 
    phone: string, 
    email: string,
    hospitalType: string,
    registrationNumber?: string,
    licenseNumber?: string,
    country?: string,
    stateProvince?: string,
    cityTown?: string,
    streetAddress?: string,
    postalCode?: string,
    availableDepartments?: string[],
    numberOfBeds?: number,
    emergencyServices?: boolean,
    ambulanceServices?: boolean,
    pharmacyAvailable?: boolean,
    operatingHours?: string,
    acceptedInsurance?: string[],
    accreditations?: string[],
    licenseDocument?: string | null
  ) => {
    const result = await createNewHospital(
      name, 
      address, 
      phone, 
      email, 
      hospitalType, 
      user?.id,
      registrationNumber,
      licenseNumber,
      country,
      stateProvince,
      cityTown,
      streetAddress,
      postalCode,
      availableDepartments,
      numberOfBeds,
      emergencyServices,
      ambulanceServices,
      pharmacyAvailable,
      operatingHours,
      acceptedInsurance,
      accreditations,
      licenseDocument
    );
    
    await refreshUserProfile();
    
    return result;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        createUser,
        inviteStaffMember,
        createHospital,
        requestPasswordReset,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
