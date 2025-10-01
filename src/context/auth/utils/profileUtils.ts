
import { supabase } from '@/lib/supabase';
import { UserData } from '../types';

export const fetchUserProfile = async (userId: string): Promise<UserData | null> => {
  try {
    console.log('Fetching profile for user ID:', userId);

    // Try to get user data from auth API first (as a fallback)
    const { data: userData } = await supabase.auth.getUser();

    // Use our security definer function to avoid RLS recursion issues
    const { data: profileData, error: profileError } = await supabase.rpc(
      "get_profile_by_id",
      { user_id: userId }
    );

    if (profileError) {
      console.error("Error fetching profile data:", profileError);
      // Use the auth user data as fallback
      const fallbackUserData: UserData = {
        id: userId,
        name: userData?.user?.user_metadata?.first_name
          ? `${userData.user.user_metadata.first_name} ${
              userData.user.user_metadata.last_name || ""
            }`.trim()
          : userData?.user?.email?.split("@")[0] || "User",
        email: userData?.user?.email || "",
        role: userData?.user?.user_metadata?.role || "staff",
        hospital: null,
        hospital_id: null,
      };

      console.log("Using fallback user data from auth:", fallbackUserData);
      return fallbackUserData;
    }

    console.log("Profile data retrieved:", profileData);

    // If there's a hospital_id, try to fetch the hospital name
    let hospitalName = null;

    // Make sure hospital_id is a valid string before using it
    if (
      profileData &&
      Array.isArray(profileData) &&
      profileData.length > 0 &&
      profileData[0].hospital_id &&
      typeof profileData[0].hospital_id === "string"
    ) {
      try {
        const { data: hospitalData } = await supabase.rpc(
          "get_hospital_by_id",
          { hospital_uuid: profileData[0].hospital_id }
        );

        if (hospitalData && Array.isArray(hospitalData) && hospitalData.length > 0) {
          hospitalName = hospitalData[0].name;
          console.log('Found hospital name:', hospitalName);
        } else {
          console.log('No hospital found with ID:', profileData[0].hospital_id);
        }
      } catch (hospitalError) {
        console.log(
          "Non-critical error fetching hospital name:",
          hospitalError
        );
        // Not critical, we can continue without the hospital name
      }
    } else {
      console.log('No valid hospital_id found in profile data');
    }

    const formattedUserData: UserData = {
      id: userId,
      name:
        profileData && Array.isArray(profileData) && profileData.length > 0
          ? `${profileData[0].first_name || ""} ${
              profileData[0].last_name || ""
            }`.trim()
          : userData?.user?.email?.split("@")[0] ||
            "User",
      email: profileData && Array.isArray(profileData) && profileData.length > 0
        ? profileData[0].email
        : userData?.user?.email || "",
      role: profileData && Array.isArray(profileData) && profileData.length > 0
        ? profileData[0].role
        : userData?.user?.user_metadata?.role || "staff",
      hospital: hospitalName,
      // Ensure hospital_id is a string or null, not an object
      hospital_id:
        profileData &&
        Array.isArray(profileData) &&
        profileData.length > 0 &&
        profileData[0].hospital_id &&
        typeof profileData[0].hospital_id === "string"
          ? profileData[0].hospital_id
          : null,
    };

    console.log("Formatted user data:", formattedUserData);
    return formattedUserData;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};
