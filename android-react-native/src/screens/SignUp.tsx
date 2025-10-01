
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

export default function SignUp() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigation = useNavigation();
  const { signUp } = useAuth();

  const handleSignUp = async () => {
    setLoading(true);
    setError('');
    try {
      if (!firstName || !lastName || !email || !password) {
        throw new Error('All fields are required');
      }
      
      const { data: authData, error: authError } = await signUp(email, password, firstName, lastName);
      if (authError) throw authError;

      // Create patient record
      const { error: patientError } = await supabase.from('patients').insert([
        {
          first_name: firstName,
          last_name: lastName,
          email: email,
          created_by: authData.session?.user.id,
          hospital_id: process.env.EXPO_PUBLIC_DEFAULT_HOSPITAL_ID || null // Default hospital ID if available
        }
      ]);

      if (patientError) throw patientError;
      navigation.navigate('SignIn' as never);
      
    } catch (error: any) {
      console.error('Error signing up:', error);
      setError(error.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const goToSignIn = () => {
    navigation.navigate('SignIn' as never);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Account</Text>
          <View style={styles.form}>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            
            <Input
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
              style={styles.input}
            />
            
            <Input
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
              style={styles.input}
            />
            
            <Input
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
            
            <Input
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />
            
            <Button onPress={handleSignUp} loading={loading}>
              Sign Up
            </Button>
            
            <Button variant="outline" onPress={goToSignIn} style={styles.link}>
              Already have an account? Sign In
            </Button>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0ea5e9',
    marginBottom: 16,
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  input: {
    marginVertical: 8,
  },
  link: {
    marginTop: 16,
  },
  error: {
    color: '#ef4444',
    marginBottom: 8,
    textAlign: 'center',
  },
});
