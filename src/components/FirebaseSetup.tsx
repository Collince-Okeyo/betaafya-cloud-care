
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Info } from 'lucide-react';

const FirebaseSetup = () => {
  const [apiKey, setApiKey] = useState('');
  const [authDomain, setAuthDomain] = useState('');
  const [projectId, setProjectId] = useState('');
  const [storageBucket, setStorageBucket] = useState('');
  const [messagingSenderId, setMessagingSenderId] = useState('');
  const [appId, setAppId] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real application, we would save these values to a secure location
    // For this demo, we'll just show a success message
    localStorage.setItem('firebase_config', JSON.stringify({
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId
    }));
    
    setShowSuccess(true);
    
    // In a real app, you would need to restart or reload the application
    // to apply these changes
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Firebase Configuration</CardTitle>
        <CardDescription>
          Enter your Firebase project credentials to enable authentication, database, and storage features.
          You can find these in your Firebase project settings.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {showSuccess ? (
          <Alert className="bg-green-50 border-green-200 text-green-800 mb-4">
            <Info className="h-4 w-4 text-green-500" />
            <AlertDescription className="text-green-700">
              Firebase configuration saved successfully! Please restart the application for changes to take effect.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="bg-blue-50 border-blue-200 text-blue-800 mb-4">
            <Info className="h-4 w-4" />
            <AlertDescription>
              Your Firebase configuration is used to connect AFYAHub to your Firebase project.
              These values should be kept confidential.
            </AlertDescription>
          </Alert>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key</Label>
              <Input
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSyC..."
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="authDomain">Auth Domain</Label>
              <Input
                id="authDomain"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
                placeholder="your-app.firebaseapp.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="projectId">Project ID</Label>
              <Input
                id="projectId"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="your-project-id"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="storageBucket">Storage Bucket</Label>
              <Input
                id="storageBucket"
                value={storageBucket}
                onChange={(e) => setStorageBucket(e.target.value)}
                placeholder="your-app.appspot.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="messagingSenderId">Messaging Sender ID</Label>
              <Input
                id="messagingSenderId"
                value={messagingSenderId}
                onChange={(e) => setMessagingSenderId(e.target.value)}
                placeholder="123456789012"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="appId">App ID</Label>
              <Input
                id="appId"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="1:123456789012:web:abc123def456"
                required
              />
            </div>
          </div>
          
          <Button type="submit" className="w-full">
            Save Firebase Configuration
          </Button>
        </form>
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        <p>
          You can update your Firebase configuration at any time. 
          For security reasons, it's recommended to set up proper Firebase Authentication rules.
        </p>
      </CardFooter>
    </Card>
  );
};

export default FirebaseSetup;
