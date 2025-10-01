
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PatientDetailErrorProps {
  errorMessage: string;
  onBackToList: () => void;
  onRetry: () => void;
}

const PatientDetailError: React.FC<PatientDetailErrorProps> = ({
  errorMessage,
  onBackToList,
  onRetry
}) => {
  return (
    <Card className="mb-4">
      <CardContent className="pt-6">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-2" />
          <h3 className="text-lg font-semibold mb-2">Error loading patient</h3>
          <p className="text-muted-foreground mb-4">{errorMessage}</p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={onBackToList}>
              Back to List
            </Button>
            <Button onClick={onRetry}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientDetailError;
