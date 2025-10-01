
import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const supabaseUrl = "https://wjjedshrepvovaipjolz.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndqamVkc2hyZXB2b3ZhaXBqb2x6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDEwMDY5NDIsImV4cCI6MjA1NjU4Mjk0Mn0.jy1dnVB0pJ84CGt2SGs0OBe9u1r5hUv0P4Nd6EMOXxE";

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true
  },
  global: {
    headers: {
      'apikey': supabaseAnonKey,
      'Content-Type': 'application/json'
    }
  }
});
