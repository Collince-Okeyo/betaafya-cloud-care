
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Appointment } from './types';
import { Badge } from '@/components/ui/badge';

interface AppointmentsListProps {
  appointments: Appointment[] | undefined;
  onSchedule: () => void;
}

const AppointmentsList: React.FC<AppointmentsListProps> = ({ 
  appointments, 
  onSchedule 
}) => {
  if (!appointments || appointments.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 pb-6 flex flex-col items-center justify-center text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Appointments Scheduled</h3>
          <p className="text-muted-foreground mb-4">
            There are no appointments scheduled for this patient yet.
          </p>
          <Button onClick={onSchedule}>
            <Plus className="mr-2 h-4 w-4" />
            Schedule First Appointment
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date & Time</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>
                  {new Date(appointment.appointment_date).toLocaleString()}
                </TableCell>
                <TableCell>{appointment.doctor_name}</TableCell>
                <TableCell>
                  <Badge className={
                    appointment.status === 'scheduled' ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' :
                    appointment.status === 'completed' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                    appointment.status === 'cancelled' ? 'bg-red-100 text-red-800 hover:bg-red-100' :
                    'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
                  }>
                    {appointment.status}
                  </Badge>
                </TableCell>
                <TableCell>{appointment.notes || 'No notes'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default AppointmentsList;
