import React from 'react';
import Logo from '@/components/Logo';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/auth';
import { Button } from '@/components/ui/button';

const TokenExpiredPage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleBackToLogin = async () => {
    // Sign out the user and redirect to landing page
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background/90 p-4">
      <div className="mb-8 text-center">
        <Logo size="lg" />
      </div>
      <div className="w-full max-w-md">
        <div className="bg-card text-card-foreground rounded-lg shadow-lg p-6 border">
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center">
              <h1 className="text-3xl font-bold text-destructive">No Valid Token</h1>
              <div className="mt-4 space-y-3">
                <p className="text-lg">
                  Your hospital's subscription token has expired or is missing.
                </p>
                <p className="text-muted-foreground">
                  Please contact your hospital administrator to renew the subscription token. You cannot access the system until a valid token is provided.
                </p>
              </div>
            </div>
            <div className="border-t pt-4">
              <div className="bg-muted/50 rounded-md p-4">
                <p className="text-sm text-muted-foreground">
                  If you're a hospital administrator, you can renew your subscription through the admin portal Settings → Tokens & Subscription. For assistance, please contact our support team at <a href="mailto:ramgjunior@gmail.com" className="text-primary hover:underline">ramgjunior@gmail.com</a>.
                </p>
              </div>
            </div>
            <div className="pt-4">
              <Button 
                onClick={handleBackToLogin}
                className="w-full"
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TokenExpiredPage; 