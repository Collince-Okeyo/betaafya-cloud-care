
import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import SplashIcon from '../components/SplashIcon';

export default function SplashScreen() {
  const navigation = useNavigation();
  const { session } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (session) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainApp' as never }],
        });
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: 'SignIn' as never }],
        });
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [session, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <SplashIcon />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0ea5e9',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
