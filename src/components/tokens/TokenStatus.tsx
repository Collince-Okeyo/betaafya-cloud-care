
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/auth';
import { TokenService } from '@/services/TokenService';
import { CircleDollarSign, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export const TokenStatus = () => {
  const [token, setToken] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const fetchTokenStatus = async () => {
    setLoading(true);
    const latestToken = await TokenService.getLatestToken();
    setToken(latestToken);
    setLoading(false);
  };
  
  useEffect(() => {
    fetchTokenStatus();
  }, []);
  
  const isExpired = token && (token.status === 'expired' || new Date(token.valid_to) < new Date());
  const isActive = token && token.status === 'active' && new Date(token.valid_to) >= new Date();
  const isRevoked = token && token.status === 'revoked';
  
  if (loading) {
    return (
      <Card className="max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl">Loading Token Status</CardTitle>
          <CardDescription>Checking subscription status...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-4">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }
  
  if (!token) {
    return (
      <Card className="max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center space-x-2">
            <CircleDollarSign className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">No Subscription</CardTitle>
          </div>
          <CardDescription>
            No active subscription found for this account. 
            Purchase a token to access all features.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="rounded-md bg-amber-50 p-4 border border-amber-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-5 w-5 text-amber-500" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-amber-800">
                  Subscription Required
                </h3>
                <p className="text-sm text-amber-700 mt-1">
                  You need to purchase a subscription token to continue using the system.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={() => navigate('/dashboard/tokens')}>
            Purchase Token
          </Button>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <Card className="max-w-md">
      <CardHeader className="space-y-1">
        <div className="flex items-center space-x-2">
          <CircleDollarSign className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">Subscription Status</CardTitle>
        </div>
        <CardDescription>
          {isActive && "Your subscription is currently active"}
          {isExpired && "Your subscription has expired"}
          {isRevoked && "Your subscription has been revoked"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        {isActive && (
          <div className="rounded-md bg-green-50 p-4 border border-green-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <CheckCircle className="h-5 w-5 text-green-500" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">
                  Active Subscription
                </h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>Amount: {token.amount} credits</p>
                  <p>
                    Expires: {format(new Date(token.valid_to), 'PP')} ({formatDistanceToNow(new Date(token.valid_to), { addSuffix: true })})
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {isExpired && (
          <div className="rounded-md bg-amber-50 p-4 border border-amber-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <Clock className="h-5 w-5 text-amber-500" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-amber-800">
                  Expired Subscription
                </h3>
                <div className="mt-2 text-sm text-amber-700">
                  <p>Amount: {token.amount} credits</p>
                  <p>
                    Expired: {format(new Date(token.valid_to), 'PP')} ({formatDistanceToNow(new Date(token.valid_to), { addSuffix: true })})
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {isRevoked && (
          <div className="rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Revoked Subscription
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>Amount: {token.amount} credits</p>
                  <p>
                    Was valid until: {format(new Date(token.valid_to), 'PP')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {(isExpired || isRevoked) ? (
          <Button className="w-full" onClick={() => navigate('/dashboard/tokens')}>
            Renew Subscription
          </Button>
        ) : (
          <Button variant="outline" className="w-full" onClick={fetchTokenStatus}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Status
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default TokenStatus;
