
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { HealthMetric } from './types';

interface HealthMetricsChartProps {
  metrics: HealthMetric[];
  valueKey: string;
  dateKey: string;
  label: string;
  unit: string;
}

const HealthMetricsChart: React.FC<HealthMetricsChartProps> = ({
  metrics,
  valueKey,
  dateKey,
  label,
  unit,
}) => {
  // Prepare data for the chart
  const chartData = metrics
    .slice() // Make a copy to avoid mutating the original array
    .sort((a, b) => new Date(a[dateKey]).getTime() - new Date(b[dateKey]).getTime())
    .map((metric) => {
      // For blood pressure, we need to parse it differently
      let value = metric[valueKey];
      if (metric.metric_type === 'blood_pressure' && typeof value === 'string') {
        const parts = value.split('/');
        value = parts[0]; // Use systolic value for the chart
      }
      
      return {
        date: format(new Date(metric[dateKey]), 'MM/dd/yyyy'),
        value: parseFloat(value),
        label: `${label} (${unit})`,
      };
    });

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            angle={-45} 
            textAnchor="end" 
            height={60} 
            tick={{ fontSize: 10 }} 
          />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip 
            formatter={(value) => [`${value} ${unit}`, label]}
            contentStyle={{ fontSize: '12px' }}
          />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#2563eb" 
            strokeWidth={2}
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HealthMetricsChart;
