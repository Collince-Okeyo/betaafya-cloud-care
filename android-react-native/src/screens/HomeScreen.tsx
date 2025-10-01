import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native-web';

const HomeScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>General Checkup</Text>
          <Text style={styles.cardDetail}>Dr. Sarah Johnson</Text>
          <Text style={styles.cardTime}>Tomorrow, 10:00 AM</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Medications</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Amoxicillin</Text>
          <Text style={styles.cardDetail}>500mg, 3 times daily</Text>
          <Text style={styles.cardTime}>4 days remaining</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Test Results</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Blood Work</Text>
          <Text style={styles.cardDetail}>Completed on May 10, 2025</Text>
          <Text style={styles.cardTime}>Normal results</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    marginTop: 16,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0ea5e9',
  },
  cardDetail: {
    fontSize: 14,
    color: '#555',
    marginTop: 4,
  },
  cardTime: {
    fontSize: 13,
    color: '#777',
    marginTop: 8,
  }
});

export default HomeScreen;
