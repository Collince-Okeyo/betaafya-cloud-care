import React, { useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TokensManagement } from "./TokensManagement";
import { Badge } from "@/components/ui/badge";
import { useTokens } from "./hooks/useTokens";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PlusCircle, Loader2, RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import CreateTokenForm from "./CreateTokenForm";
import TokenCard from "./TokenCard";

const TokensTab = () => {
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const { 
    tokens, 
    activeTokens,
    expiredTokens,
    revokedTokens,
    isLoading, 
    isCreatingToken,
    refetch,
    updateTokenStatus,
    expireTokens 
  } = useTokens();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const handleRevokeToken = async (tokenId: string) => {
    if (window.confirm('Are you sure you want to revoke this token? This action cannot be undone.')) {
      updateTokenStatus({ tokenId, status: 'revoked' });
    }
  };

  const handleForceExpire = async () => {
    if (window.confirm('Are you sure you want to expire all tokens that have passed their valid_to date?')) {
      expireTokens();
    }
  };

  const hasExpiredTokens = expiredTokens.length > 0;
  const hasActiveTokens = activeTokens.length > 0;
  const activeTokensExpiringSoon = activeTokens.some(token => {
    const validToDate = new Date(token.valid_to);
    return validToDate < new Date();
  });
  const activeTokensCount = activeTokens.length;

  useEffect(() => {
    if (hasExpiredTokens && !hasActiveTokens) {
      navigate('/renew-subscription');
    }
  }, [hasExpiredTokens, hasActiveTokens, navigate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tokens</h2>
          <p className="text-muted-foreground">
            Manage your subscription tokens
          </p>
        </div>
        
        {hasActiveTokens ? (
          <Badge variant={activeTokensExpiringSoon ? "outline" : "default"}>
            {activeTokensExpiringSoon
              ? "Expiring Soon"
              : `${activeTokensCount} Active Tokens`}
          </Badge>
        ) : (
          <Badge variant="destructive">No Active Tokens</Badge>
        )}
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Access Tokens Management</CardTitle>
              <CardDescription>
                Manage your subscription tokens for system access
              </CardDescription>
            </div>
            {!hasActiveTokens && hasExpiredTokens && (
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => setShowCreateForm(true)}
              >
                Renew Subscription
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-lg font-medium">Your Tokens</h3>
              <p className="text-sm text-muted-foreground">
                You have {activeTokens.length} active token(s), {expiredTokens.length} expired, and {revokedTokens.length} revoked
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <RotateCw className="mr-2 h-4 w-4" />
                )}
                Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleForceExpire}
              >
                Expire Old Tokens
              </Button>
              <Button 
                onClick={() => setShowCreateForm(!showCreateForm)}
                disabled={isCreatingToken}
              >
                {isCreatingToken ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <PlusCircle className="mr-2 h-4 w-4" />
                )}
                {showCreateForm ? 'Cancel' : 'New Token'}
              </Button>
            </div>
          </div>
          
          <Separator />
          
          {!hasActiveTokens && (
            <Alert variant="destructive" className="mb-4 border-amber-500 bg-amber-50">
              <AlertTitle className="text-amber-800">Attention Required</AlertTitle>
              <AlertDescription className="text-amber-700">
                {hasExpiredTokens 
                  ? "You don't have any active tokens. Please renew your subscription to ensure uninterrupted access."
                  : "You don't have any active tokens. Create a new token to maintain full system access."}
              </AlertDescription>
            </Alert>
          )}
          
          {showCreateForm && (
            <div className="border rounded-lg p-4 mb-4 bg-muted/20">
              <h3 className="text-base font-medium mb-2">Create New Token</h3>
              <CreateTokenForm onComplete={() => setShowCreateForm(false)} />
            </div>
          )}
          
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : tokens.length === 0 ? (
            <Alert>
              <AlertTitle>No tokens found</AlertTitle>
              <AlertDescription>
                You don't have any tokens yet. Create a new token to get started.
              </AlertDescription>
            </Alert>
          ) : (
            <Tabs defaultValue="active" className="w-full">
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="active">
                  Active ({activeTokens.length})
                </TabsTrigger>
                <TabsTrigger value="expired">
                  Expired ({expiredTokens.length})
                </TabsTrigger>
                <TabsTrigger value="revoked">
                  Revoked ({revokedTokens.length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="active" className="mt-0">
                {activeTokens.length === 0 ? (
                  <Alert>
                    <AlertDescription>
                      No active tokens found.
                    </AlertDescription>
                  </Alert>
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
              
              <TabsContent value="expired" className="mt-0">
                {expiredTokens.length === 0 ? (
                  <Alert>
                    <AlertDescription>
                      No expired tokens found.
                    </AlertDescription>
                  </Alert>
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
              
              <TabsContent value="revoked" className="mt-0">
                {revokedTokens.length === 0 ? (
                  <Alert>
                    <AlertDescription>
                      No revoked tokens found.
                    </AlertDescription>
                  </Alert>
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
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TokensTab;
