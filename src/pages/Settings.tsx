
import React, { useEffect, useState } from 'react';
import SettingsLayout from '@/components/settings/SettingsLayout';
import { TokenService } from '@/services/TokenService';
import { useAuth } from '@/context/auth';

const Settings: React.FC = () => {
  const [hasValidToken, setHasValidToken] = useState<boolean | true>(true);
  const { isAuthenticated, user } = useAuth();
  
  useEffect(() => {
    // Check token validity when component mounts
    const checkTokenValidity = async () => {
      if (isAuthenticated && user) {
        const isValid = await TokenService.hasValidToken();
        setHasValidToken(isValid);
      }
    };
    
    checkTokenValidity();
  }, [isAuthenticated, user]);

  return (
    <SettingsLayout defaultTab={!hasValidToken ? "tokens" : undefined} />
  );
};

export default Settings;
