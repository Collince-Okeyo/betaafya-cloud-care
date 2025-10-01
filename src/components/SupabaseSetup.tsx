
import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2, Database, Info } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const SupabaseSetup: React.FC = () => {
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'untested' | 'success' | 'failed'>('untested');
  const [connectionDetails, setConnectionDetails] = useState<{
    databaseInfo?: string;
    tablesCount?: number;
    error?: string;
  }>({});
  
  const testConnection = async () => {
    setIsTestingConnection(true);
    setConnectionDetails({});
    
    try {
      // Test if we can connect to Supabase and get database information
      const { data: dbInfo, error: dbInfoError } = await supabase.rpc('get_db_version');
      
      if (dbInfoError) {
        console.warn("Could not fetch DB version, falling back to simpler test:", dbInfoError);
        // Fallback - just try to access a table
        const { data, error } = await supabase
          .from('hospitals')
          .select('*', { head: true });
        
        if (error) throw error;
        
        setConnectionStatus('success');
        setConnectionDetails({
          databaseInfo: "Connected to Supabase",
          tablesCount: 0
        });
      } else {
        // Get table counts for more detailed info
        const { count, error: tablesError } = await supabase
          .from('information_schema.tables')
          .select('*', { count: 'exact', head: true })
          .eq('table_schema', 'public');
          
        setConnectionStatus('success');
        setConnectionDetails({
          databaseInfo: dbInfo ? `PostgreSQL ${dbInfo}` : "Connected to Supabase",
          tablesCount: count || 0
        });
      }
      
      toast({
        title: 'Connection Successful',
        description: 'Your Supabase connection is working properly.',
      });
    } catch (error: any) {
      console.error('Supabase connection error:', error);
      setConnectionStatus('failed');
      setConnectionDetails({
        error: error.message || "Unknown connection error"
      });
      
      toast({
        title: 'Connection Failed',
        description: 'Could not connect to Supabase. Please check your configuration.',
        variant: 'destructive',
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Supabase Connection
        </CardTitle>
        <CardDescription>
          Configure your connection to Supabase for data storage and authentication.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {connectionStatus === 'success' ? (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800">Connected</AlertTitle>
            <AlertDescription className="text-green-700">
              Your application is successfully connected to Supabase.
              {connectionDetails.databaseInfo && (
                <p className="mt-2 text-sm">{connectionDetails.databaseInfo}</p>
              )}
              {connectionDetails.tablesCount !== undefined && (
                <p className="text-sm">Public tables available: {connectionDetails.tablesCount}</p>
              )}
            </AlertDescription>
          </Alert>
        ) : connectionStatus === 'failed' ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Connection Failed</AlertTitle>
            <AlertDescription>
              Could not connect to Supabase. Please check your configuration and try again.
              {connectionDetails.error && (
                <p className="mt-2 text-sm overflow-auto max-h-24">{connectionDetails.error}</p>
              )}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Supabase Project URL</Label>
              <Input value="https://wjjedshrepvovaipjolz.supabase.co" readOnly className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label>Anon Public Key</Label>
              <Input 
                value="eyJhbGci...6EMOXxE" 
                type="password"
                readOnly 
                className="bg-gray-50" 
              />
              <p className="text-xs text-muted-foreground">
                Your API keys are securely configured in the application.
              </p>
            </div>
            <Alert className="mt-4 bg-blue-50 border-blue-200">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertTitle className="text-blue-800">Database Connection</AlertTitle>
              <AlertDescription className="text-blue-700">
                The connection status indicates whether your application can communicate with the Supabase project.
                Click "Test Connection" to verify connectivity.
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button 
          onClick={testConnection}
          disabled={isTestingConnection}
          className="w-full"
        >
          {isTestingConnection 
            ? 'Testing Connection...' 
            : connectionStatus === 'success' 
              ? 'Test Connection Again' 
              : 'Test Connection'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default SupabaseSetup;
