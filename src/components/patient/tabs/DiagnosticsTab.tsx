
import React from 'react';
import { PatientTabProps } from '../types';
import { useDiagnostics } from '../diagnostic/useDiagnostics';
import DiagnosticsList from '../diagnostic/DiagnosticsList';
import DiagnosticDialog from '../diagnostic/DiagnosticDialog';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DiagnosticsTab: React.FC<PatientTabProps> = ({ patient }) => {
  const {
    diagnostics,
    isLoading,
    error,
    isDialogOpen,
    setIsDialogOpen,
    addDiagnosticMutation,
    user
  } = useDiagnostics();

  // Check if the current user is a doctor
  const isDoctor = user?.role === 'doctor';

  const handleAddDiagnostic = () => {
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading diagnostics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Diagnostics</h3>
        {isDoctor && (
          <Button onClick={handleAddDiagnostic}>
            Add Diagnostic
          </Button>
        )}
      </div>

      <DiagnosticsList 
        diagnostics={Array.isArray(diagnostics) ? diagnostics : []} 
        onAddDiagnostic={handleAddDiagnostic}
        showAddButton={isDoctor}
      />
      
      {isDoctor && (
        <DiagnosticDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={addDiagnosticMutation.mutate}
          isPending={addDiagnosticMutation.isPending}
        />
      )}
    </div>
  );
};

export default DiagnosticsTab;
