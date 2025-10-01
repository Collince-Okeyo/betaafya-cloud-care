
import { create } from 'zustand';
import { supabase } from '../lib/supabase';

interface AuthStore {
  session: any | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<{data: any, error: any}>;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthStore>((set) => ({
  session: null,
  loading: true,
  signIn: async (email: string, password: string) => {
    const { error, data } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    set({ session: data.session });
  },
  signUp: async (email: string, password: string, firstName: string, lastName: string) => {
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    });
    if (error) throw error;
    set({ session: data.session });
    return {data, error: null};
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null });
  },
}));

// Set up auth state listener
supabase.auth.onAuthStateChange((event, session) => {
  useAuth.setState({ session, loading: false });
});
