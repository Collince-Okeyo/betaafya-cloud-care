import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native-web';
import { Pill, Clock, Calendar, Search } from 'lucide-react';

const PrescriptionsScreen = () => {
  const prescriptions = [
    {
      id: '1',
      medicationName: 'Amoxicillin',
      dosage: '500mg',
      frequency: '3 times daily',
      startDate: 'May 1, 2025',
      endDate: 'May 10, 2025',
      refillsRemaining: 0
    },
    {
      id: '2',
      medicationName: 'Lisinopril',
      dosage: '10mg',
      frequency: 'Once daily',
      startDate: 'April 15, 2025',
      endDate: 'Ongoing',
      refillsRemaining: 5
    },
    {
      id: '3',
      medicationName: 'Metformin',
      dosage: '500mg',
      frequency: 'Twice daily',
      startDate: 'March 1, 2025',
      endDate: 'Ongoing',
      refillsRemaining: 2
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Prescriptions</Text>
        <View style={styles.searchBar}>
          <Search size={20} color="#666" />
          <Text style={styles.searchText}>Search Medications</Text>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView}>
        {prescriptions.map(prescription => (
          <View key={prescription.id} style={styles.prescriptionCard}>
            <View style={styles.medicationInfo}>
              <Pill size={24} color="#0ea5e9" />
              <View style={styles.medicationDetails}>
                <Text style={styles.medicationName}>{prescription.medicationName}</Text>
                <Text style={styles.dosage}>{prescription.dosage}</Text>
              </View>
            </View>
            
            <View style={styles.prescriptionDetail}>
              <Clock size={16} color="#555" />
              <Text style={styles.detailText}>{prescription.frequency}</Text>
            </View>
            
            <View style={styles.prescriptionDetail}>
              <Calendar size={16} color="#555" />
              <Text style={styles.detailText}>
                {prescription.startDate} - {prescription.endDate}
              </Text>
            </View>
            
            <View style={styles.refills}>
              <Text style={styles.refillsText}>
                Refills Remaining: {prescription.refillsRemaining}
              </Text>
            </View>
            
            <TouchableOpacity style={styles.requestRefillButton}>
              <Text style={styles.requestRefillText}>Request Refill</Text>
            </TouchableOpacity>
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
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  searchText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  prescriptionCard: {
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
  medicationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  medicationDetails: {
    marginLeft: 12,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0ea5e9',
  },
  dosage: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  prescriptionDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#555',
  },
  refills: {
    marginTop: 8,
  },
  refillsText: {
    fontSize: 14,
    color: '#777',
  },
  requestRefillButton: {
    backgroundColor: '#e0f7fa',
    paddingVertical: 10,
    borderRadius: 4,
    marginTop: 12,
    alignItems: 'center',
  },
  requestRefillText: {
    color: '#0ea5e9',
    fontWeight: '500',
  }
});

export default PrescriptionsScreen;
