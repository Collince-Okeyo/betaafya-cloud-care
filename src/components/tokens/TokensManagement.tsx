import React, { useState } from "react";
import TokenCard from "./TokenCard";
import { Button } from "@/components/ui/button";
import { PlusCircle, RotateCw, Clock, X, Check, AlertCircle, RefreshCw, Calendar } from "lucide-react";
import TokenRenewal from "./TokenRenewal";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTokens } from "./hooks/useTokens";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { differenceInDays } from "date-fns";
import { TokenService } from "@/services/TokenService";
import { toast } from "@/hooks/use-toast";

export const TokensManagement: React.FC = () => {
  const { 
    activeTokens, 
    expiredTokens, 
    revokedTokens,
    isLoading, 
    isError, 
    error, 
    refetch, 
    isCreatingToken,
    isAdmin,
    createAdminToken,
    createHospitalToken,
    updateTokenStatus,
    expireTokens
  } = useTokens();
  
  const [showTokenRenewal, setShowTokenRenewal] = useState(false);
  const [isCheckingExpired, setIsCheckingExpired] = useState(false);
  
  // Fetch hospitals for admin users
  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hospitals')
        .select('id, name')
        .order('name');
        
      if (error) throw error;
      return data || [];
    },
    enabled: isAdmin
  });

  // Check if there are any active tokens
  const hasActiveTokens = activeTokens.length > 0;
  
  // Find the token expiring soonest (if any)
  const expiringSoonToken = activeTokens.length > 0 
    ? activeTokens.reduce((soonest, current) => {
        const soonestDays = differenceInDays(new Date(soonest.valid_to), new Date());
        const currentDays = differenceInDays(new Date(current.valid_to), new Date());
        return currentDays < soonestDays ? current : soonest;
      })
    : null;

  const daysUntilExpiry = expiringSoonToken 
    ? differenceInDays(new Date(expiringSoonToken.valid_to), new Date())
    : null;
  
  const handleRevokeToken = (tokenId: string) => {
    if (window.confirm('Are you sure you want to revoke this token? This action cannot be undone.')) {
      updateTokenStatus({ tokenId, status: 'revoked' });
    }
  };

  const handleCheckExpiredTokens = async () => {
    setIsCheckingExpired(true);
    try {
      const result = await TokenService.checkAndUpdateExpiredTokens();
      if (result.success) {
        // Refetch tokens to get updated data
        refetch();
      }
    } catch (error) {
      console.error('Error checking expired tokens:', error);
    } finally {
      setIsCheckingExpired(false);
    }
  };
  
  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : 'Failed to load tokens'}
        </AlertDescription>
      </Alert>
    );
  }
  
  const allActive = activeTokens.length > 0;
  const allExpired = expiredTokens.length > 0;
  const allRevoked = revokedTokens.length > 0;
  
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold">Token Management</h2>
          <p className="text-muted-foreground">
            Manage your subscription tokens
          </p>
          {daysUntilExpiry !== null && daysUntilExpiry <= 30 && (
            <div className="text-sm text-amber-500 dark:text-amber-400 flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Expiring in {daysUntilExpiry} {daysUntilExpiry === 1 ? 'day' : 'days'}</span>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RotateCw className={`h-4 w-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleCheckExpiredTokens}
            disabled={isCheckingExpired}
          >
            <Calendar className={`h-4 w-4 mr-1 ${isCheckingExpired ? 'animate-spin' : ''}`} />
            Check Expired
          </Button>

          {!hasActiveTokens && (
            <Button
              size="sm"
              onClick={() => setShowTokenRenewal(!showTokenRenewal)}
              variant={expiredTokens.length > 0 ? "destructive" : "default"}
            >
              {expiredTokens.length > 0 ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Renew Token
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4 mr-1" />
                  Create Token
                </>
              )}
            </Button>
          )}

          {/* Show Renew button when token is expiring within 5 days */}
          {hasActiveTokens && daysUntilExpiry !== null && daysUntilExpiry <= 5 && (
            <Button
              size="sm"
              onClick={() => setShowTokenRenewal(!showTokenRenewal)}
              variant="destructive"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Renew Token ({daysUntilExpiry} {daysUntilExpiry === 1 ? 'day' : 'days'} left)
            </Button>
          )}
        </div>
      </div>
      
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            Active ({activeTokens.length})
          </TabsTrigger>
          <TabsTrigger value="expired" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Expired ({expiredTokens.length})
          </TabsTrigger>
          <TabsTrigger value="revoked" className="flex items-center gap-2">
            <X className="h-4 w-4" />
            Revoked ({revokedTokens.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="active" className="mt-4">
          {!allActive ? (
            <div className="text-center py-8 text-muted-foreground">
              No active tokens found
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeTokens.map(token => (
                <TokenCard 
                  key={token.id} 
                  token={token}
                  onRevoke={() => handleRevokeToken(token.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="expired" className="mt-4">
          {!allExpired ? (
            <div className="text-center py-8 text-muted-foreground">
              No expired tokens found
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expiredTokens.map(token => (
                <TokenCard 
                  key={token.id} 
                  token={token}
                />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="revoked" className="mt-4">
          {!allRevoked ? (
            <div className="text-center py-8 text-muted-foreground">
              No revoked tokens found
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {revokedTokens.map(token => (
                <TokenCard 
                  key={token.id} 
                  token={token}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {showTokenRenewal && (
        <>
          <Separator className="my-8" />
          <TokenRenewal onComplete={() => {
            setShowTokenRenewal(false);
            refetch();
          }} />
        </>
      )}
    </div>
  );
};

export default TokensManagement;
