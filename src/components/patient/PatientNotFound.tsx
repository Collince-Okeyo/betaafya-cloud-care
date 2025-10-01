
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PatientNotFoundProps {
  onBackToList: () => void;
}

const PatientNotFound: React.FC<PatientNotFoundProps> = ({ onBackToList }) => {
  return (
    <Card className="mb-4">
      <CardContent className="pt-6">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Patient not found</h3>
          <p className="text-muted-foreground mb-4">
            The patient you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Button variant="outline" onClick={onBackToList}>
            Back to List
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientNotFound;
