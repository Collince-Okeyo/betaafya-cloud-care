import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar, Clock, MapPin, Plus } from 'lucide-react';

const AppointmentsScreen = () => {
  const appointments = [
    {
      id: '1',
      doctorName: 'Dr. Sarah Johnson',
      specialty: 'Cardiologist',
      date: 'May 15, 2025',
      time: '10:00 AM',
      location: 'AfyaHub Medical Center',
      status: 'upcoming'
    },
    {
      id: '2',
      doctorName: 'Dr. Michael Chen',
      specialty: 'Dermatologist',
      date: 'June 2, 2025',
      time: '2:30 PM',
      location: 'AfyaHub Clinic',
      status: 'upcoming'
    },
    {
      id: '3',
      doctorName: 'Dr. Emily Rodriguez',
      specialty: 'General Practitioner',
      date: 'April 10, 2025',
      time: '9:15 AM',
      location: 'AfyaHub Medical Center',
      status: 'completed'
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
        <TouchableOpacity style={styles.addButton}>
          <Plus size={20} color="white" />
          <Text style={styles.addButtonText}>New</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.scrollView}>
        {appointments.map(appointment => (
          <View 
            key={appointment.id} 
            style={[
              styles.appointmentCard,
              appointment.status === 'completed' && styles.completedAppointment
            ]}
          >
            <View style={styles.appointmentHeader}>
              <Text style={styles.doctorName}>{appointment.doctorName}</Text>
              <Text style={styles.specialty}>{appointment.specialty}</Text>
            </View>
            
            <View style={styles.appointmentDetail}>
              <Calendar size={16} color="#555" />
              <Text style={styles.detailText}>{appointment.date}</Text>
            </View>
            
            <View style={styles.appointmentDetail}>
              <Clock size={16} color="#555" />
              <Text style={styles.detailText}>{appointment.time}</Text>
            </View>
            
            <View style={styles.appointmentDetail}>
              <MapPin size={16} color="#555" />
              <Text style={styles.detailText}>{appointment.location}</Text>
            </View>
            
            {appointment.status === 'upcoming' ? (
              <View style={styles.actions}>
                <TouchableOpacity style={styles.rescheduleButton}>
                  <Text style={styles.rescheduleButtonText}>Reschedule</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.statusContainer}>
                <Text style={styles.completedStatus}>Completed</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0ea5e9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '500',
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  appointmentCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  completedAppointment: {
    opacity: 0.7,
  },
  appointmentHeader: {
    marginBottom: 12,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  specialty: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  appointmentDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#555',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  rescheduleButton: {
    backgroundColor: '#f0f9ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 8,
  },
  rescheduleButtonText: {
    color: '#0ea5e9',
    fontWeight: '500',
  },
  cancelButton: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  cancelButtonText: {
    color: '#ef4444',
    fontWeight: '500',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  completedStatus: {
    color: '#10b981',
    fontWeight: '500',
  }
});

export default AppointmentsScreen;
