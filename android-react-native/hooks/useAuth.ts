
import { create } from 'zustand';
import { createClient } from '@supabase/supabase-js';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

// Initialize Supabase with Expo SecureStore
const supabaseUrl = "https://wjjedshrepvovaipjolz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqamVkc2hyZXB2b3ZhaXBqb2x6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDEwMDY5NDIsImV4cCI6MjA1NjU4Mjk0Mn0.jy1dnVB0pJ84CGt2SGs0OBe9u1r5hUv0P4Nd6EMOXxE";

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: {
      async getItem(key) {
        return SecureStore.getItemAsync(key);
      },
      async setItem(key, value) {
        await SecureStore.setItemAsync(key, value);
      },
      async removeItem(key) {
        await SecureStore.deleteItemAsync(key);
      },
    },
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

interface AuthStore {
  session: any | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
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
    router.replace('/');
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
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null });
    router.replace('/auth/sign-in');
  },
}));

// Set up auth state listener
supabase.auth.onAuthStateChange((event, session) => {
  useAuth.setState({ session, loading: false });
});
