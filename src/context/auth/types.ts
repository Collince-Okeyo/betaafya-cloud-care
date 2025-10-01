
import { Session } from '@supabase/supabase-js';

export type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
  hospital: string | null;
  hospital_id: string | null;
};

export type User = {
  id: string;
  email: string;
  name?: string;
  role?: string;
  hospital_id?: string | null;
};

export interface AuthContextType {
  user: UserData | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  createUser: (email: string, password: string, firstName: string, lastName: string, role: string, hospitalId?: string) => Promise<void>;
  inviteStaffMember: (firstName: string, lastName: string, email: string, role: string, hospitalId: string) => Promise<{ success: boolean; tempPassword?: string }>;
  createHospital: (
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
  ) => Promise<{ id: string }>;
  requestPasswordReset: (email: string) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}
