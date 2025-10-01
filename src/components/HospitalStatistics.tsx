
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/auth';
import { supabase } from '@/lib/supabase';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

interface HospitalStatsProps {
  hospitalId: string;
}

interface HospitalStats {
  patientsCount: number;
  appointmentsCount: number;
  doctorsCount: number;
  nursesCount: number;
  usersCount: number;
  patientsByMonth: { month: string; count: number }[];
}

const HospitalStatistics: React.FC<HospitalStatsProps> = ({ hospitalId }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<HospitalStats>({
    patientsCount: 0,
    appointmentsCount: 0,
    doctorsCount: 0,
    nursesCount: 0,
    usersCount: 0,
    patientsByMonth: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHospitalStats = async () => {
      if (!hospitalId) return;

      try {
        // Get all profiles in the hospital using the RPC function
        const { data: usersData, error: usersError } = await supabase.rpc(
          'get_hospital_profiles',
          { hospital_id_param: hospitalId }
        );

        if (usersError) {
          console.error('Error fetching users:', usersError);
          throw usersError;
        }

        // Filter for doctors and nurses
        const doctors = usersData.filter(user => user.role === 'doctor');
        const nurses = usersData.filter(user => user.role === 'nurse');

        // Get patient count using the secure function
        const { data: patientsCount, error: patientsCountError } = await supabase.rpc(
          'count_hospital_patients',
          { hospital_uuid: hospitalId }
        );

        if (patientsCountError) {
          console.error('Error counting patients:', patientsCountError);
          throw patientsCountError;
        }

        // Get appointments count using the secure function
        const { data: appointmentsCount, error: appointmentsCountError } = await supabase.rpc(
          'count_hospital_appointments',
          { hospital_uuid: hospitalId }
        );

        if (appointmentsCountError) {
          console.error('Error counting appointments:', appointmentsCountError);
          throw appointmentsCountError;
        }

        // For patients by month, we need the actual patient data
        const { data: patientsData, error: patientsError } = await supabase.rpc(
          'get_hospital_patients',
          { input_hospital_id: hospitalId }
        );

        if (patientsError) {
          console.error('Error fetching patients for month stats:', patientsError);
          throw patientsError;
        }

        // Calculate patients by month
        const patientsByMonth = calculatePatientsByMonth(patientsData || []);

        setStats({
          patientsCount: patientsCount || 0,
          appointmentsCount: appointmentsCount || 0,
          doctorsCount: doctors.length,
          nursesCount: nurses.length,
          usersCount: usersData.length,
          patientsByMonth,
        });
      } catch (error) {
        console.error('Error fetching hospital statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHospitalStats();
  }, [hospitalId, user?.id]);

  const calculatePatientsByMonth = (patients: any[]) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const patientCountsByMonth: { [key: string]: number } = {};

    // Initialize all months with 0
    months.forEach(month => {
      patientCountsByMonth[month] = 0;
    });

    // Count patients by month for the current year
    patients.forEach(patient => {
      const createdAt = new Date(patient.created_at);
      if (createdAt.getFullYear() === currentYear) {
        const monthName = months[createdAt.getMonth()];
        patientCountsByMonth[monthName] = (patientCountsByMonth[monthName] || 0) + 1;
      }
    });

    // Convert to array format for chart
    return Object.entries(patientCountsByMonth).map(([month, count]) => ({
      month,
      count,
    }));
  };

  if (loading) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Patients</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{stats.patientsCount}</div>
          <p className="text-xs text-muted-foreground">Total registered patients</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{stats.appointmentsCount}</div>
          <p className="text-xs text-muted-foreground">Total scheduled appointments</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Staff</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{stats.usersCount}</div>
          <p className="text-xs text-muted-foreground">
            {stats.doctorsCount} doctors, {stats.nursesCount} nurses
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle>New Patients (This Year)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            {stats.patientsByMonth.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.patientsByMonth}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    className="text-xs text-muted-foreground"
                  />
                  <YAxis
                    className="text-xs text-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--background)',
                      borderColor: 'var(--border)',
                      borderRadius: '0.375rem'
                    }}
                  />
                  <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]}>
                    {stats.patientsByMonth.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${210 + index * 5}, 100%, 50%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No patient data available for this year</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HospitalStatistics;
