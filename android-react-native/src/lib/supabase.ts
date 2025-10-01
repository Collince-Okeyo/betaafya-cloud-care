
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// Supabase configuration
const supabaseUrl = "https://wjjedshrepvovaipjolz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqamVkc2hyZXB2b3ZhaXBqb2x6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDEwMDY5NDIsImV4cCI6MjA1NjU4Mjk0Mn0.jy1dnVB0pJ84CGt2SGs0OBe9u1r5hUv0P4Nd6EMOXxE";

// Create custom storage adapter for Expo SecureStore
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    SecureStore.deleteItemAsync(key);
  }
};

// Initialize Supabase with Expo SecureStore
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
