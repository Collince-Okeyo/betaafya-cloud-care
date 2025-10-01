
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, LineChart, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HealthMetric } from './types';
import HealthMetricForm from './HealthMetricForm';
import HealthMetricsChart from './HealthMetricsChart';
import HealthMetricsList from './HealthMetricsList';

const HealthMetricsTab = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Fetch patient health metrics
  const { data: metrics, isLoading, error } = useQuery({
    queryKey: ['healthMetrics', patientId],
    queryFn: async () => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('get_patient_health_metrics', { 
          input_patient_id: patientId 
        });
        
      if (error) throw error;
      
      return data as HealthMetric[];
    },
    enabled: !!patientId && !!user,
  });

  // Add health metric mutation
  const addHealthMetricMutation = useMutation({
    mutationFn: async (values: any) => {
      if (!patientId) throw new Error('No patient ID provided');
      
      const { data, error } = await supabase
        .rpc('add_health_metric', {
          input_patient_id: patientId,
          input_metric_type: values.metric_type,
          input_value: values.value,
          input_unit: values.unit || null,
          input_notes: values.notes || null
        });
        
      if (error) throw error;
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: 'Health metric added',
        description: 'The health metric has been successfully recorded.',
      });
      setIsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['healthMetrics', patientId] });
    },
    onError: (error) => {
      toast({
        title: 'Error adding health metric',
        description: (error as Error).message || 'Failed to add health metric',
        variant: 'destructive',
      });
    },
  });

  const handleAddMetric = (values: any) => {
    addHealthMetricMutation.mutate(values);
  };

  // Filter metrics by type for visualization
  const weightMetrics = metrics?.filter(m => m.metric_type === 'weight') || [];
  const bloodPressureMetrics = metrics?.filter(m => m.metric_type === 'blood_pressure') || [];
  const glucoseMetrics = metrics?.filter(m => m.metric_type === 'glucose') || [];

  if (isLoading) {
    return (
      <div className="py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Loading health metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
            <p className="text-muted-foreground mb-4">{(error as Error).message}</p>
            <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['healthMetrics', patientId] })}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Health Metrics</h3>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Metric
        </Button>
      </div>

      {metrics && metrics.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weightMetrics.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-md">Weight Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <HealthMetricsChart 
                    metrics={weightMetrics.slice(0, 10)} 
                    valueKey="value" 
                    dateKey="recorded_at"
                    label="Weight"
                    unit={weightMetrics[0].unit || 'kg'}
                  />
                </CardContent>
              </Card>
            )}
            
            {bloodPressureMetrics.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-md">Blood Pressure</CardTitle>
                </CardHeader>
                <CardContent>
                  <HealthMetricsChart 
                    metrics={bloodPressureMetrics.slice(0, 10)} 
                    valueKey="value" 
                    dateKey="recorded_at"
                    label="BP"
                    unit={bloodPressureMetrics[0].unit || 'mmHg'}
                  />
                </CardContent>
              </Card>
            )}
            
            {glucoseMetrics.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-md">Blood Glucose</CardTitle>
                </CardHeader>
                <CardContent>
                  <HealthMetricsChart 
                    metrics={glucoseMetrics.slice(0, 10)} 
                    valueKey="value" 
                    dateKey="recorded_at"
                    label="Glucose"
                    unit={glucoseMetrics[0].unit || 'mg/dL'}
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Metrics History</CardTitle>
            </CardHeader>
            <CardContent>
              <HealthMetricsList metrics={metrics} />
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-8 text-center">
            <LineChart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No health metrics recorded for this patient.</p>
            <Button variant="outline" className="mt-4" onClick={() => setIsDialogOpen(true)}>
              Record First Metric
            </Button>
          </CardContent>
        </Card>
      )}
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Health Metric</DialogTitle>
          </DialogHeader>
          <HealthMetricForm onSubmit={handleAddMetric} isPending={addHealthMetricMutation.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HealthMetricsTab;
