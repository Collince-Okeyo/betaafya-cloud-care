
import React from 'react';
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { HealthMetric } from './types';

interface HealthMetricsListProps {
  metrics: HealthMetric[];
}

const HealthMetricsList: React.FC<HealthMetricsListProps> = ({ metrics }) => {
  // Format metric type for display
  const formatMetricType = (type: string): string => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Get badge color based on metric type
  const getBadgeVariant = (type: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (type) {
      case 'weight':
        return 'default';
      case 'blood_pressure':
        return 'destructive';
      case 'heart_rate':
        return 'destructive';
      case 'glucose':
        return 'outline';
      case 'temperature':
        return 'destructive';
      case 'oxygen_saturation':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Metric</TableHead>
            <TableHead>Value</TableHead>
            <TableHead>Recorded By</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {metrics.map((metric) => (
            <TableRow key={metric.id}>
              <TableCell className="whitespace-nowrap">
                {format(new Date(metric.recorded_at), 'MMM d, yyyy h:mm a')}
              </TableCell>
              <TableCell>
                <Badge variant={getBadgeVariant(metric.metric_type)}>
                  {formatMetricType(metric.metric_type)}
                </Badge>
              </TableCell>
              <TableCell className="font-medium whitespace-nowrap">
                {metric.value} {metric.unit}
              </TableCell>
              <TableCell>{metric.recorder_name}</TableCell>
              <TableCell className="max-w-xs truncate">
                {metric.notes || "-"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default HealthMetricsList;
