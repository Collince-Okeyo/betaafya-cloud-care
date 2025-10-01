
import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';

export default function Index() {
  const { session } = useAuth();

  // If no session, redirect to sign in
  if (!session) {
    return <Redirect href="/auth/sign-in" />;
  }

  // If there is a session, redirect to the main app
  return <Redirect href="/home" />;
}
