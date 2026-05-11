import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { STYLES } from 'src/index';
import PageHeader from 'src/components/header/PageHeader';
import { useEffect, useState } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from 'src/config';

export default function AyudaInfo() {
  const styles = STYLES.AboutUs;
  const [member, setMember] = useState<any>(null); // Initialize as null instead of undefined

  useEffect(() => {
    const fetchData = async () => {
      const memberId = await AsyncStorage.getItem('ID');
      try {
        // IP_Change
        const response = await axios.get(`${API_BASE_URL}/members/approved-members/${memberId}`);
        setMember(response.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <View style={styles.main}>
      <PageHeader name="Verified User" />
      <Text style={{ fontSize: 25, fontWeight: '600', paddingBottom: 30, textAlign: 'center' }}>Ayuda Claim Process</Text>

      {/* Disclaimer with bold contact number */}
      <Text style={{ fontSize: 16, textAlign: 'justify', marginBottom: 20, paddingHorizontal: 20 }}>
        <Text style={{ fontWeight: 'bold' }}>Disclaimer: </Text>
        Please wait for the admin to contact you through your registered contact number (
        {member ? ( // Check if member is defined
          <Text style={{ fontWeight: 'bold' }}>{member.phone}</Text>
        ) : (
          <Text style={{ fontWeight: 'bold' }}>Loading...</Text> // Show a fallback while loading
        )}
        ). The date of availability for claiming Ayuda will be communicated to you.
      </Text>

      <View style={styles.container}>
        <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-evenly' }}>
          <View style={{ width: 'auto' }}>
            <View
              style={{
                borderColor: 'black',
                borderWidth: 2,
                borderRadius: 20,
                width: 100,
                height: 100,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialCommunityIcons name="file-document-edit-outline" size={50} color="black" />
            </View>
            <Text style={{ width: 100, textAlign: 'center' }} numberOfLines={5}>
              Fill in your personal information to register
            </Text>
          </View>

          <View style={{ width: 'auto', alignItems: 'center' }}>
            <View
              style={{
                borderColor: 'black',
                borderWidth: 2,
                borderRadius: 20,
                width: 100,
                height: 100,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialCommunityIcons name="scan-helper" size={50} color="black" />
            </View>
            <Text style={{ width: 100, textAlign: 'center' }} numberOfLines={5}>
              Register your identity with face recognition
            </Text>
          </View>
        </View>

        <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-evenly' }}>
          <View style={{ width: 'auto', alignItems: 'center' }}>
            <View style={{ width: 'auto', alignItems: 'center' }}>
              <View
                style={{
                  borderColor: 'black',
                  borderWidth: 2,
                  borderRadius: 20,
                  width: 100,
                  height: 100,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FontAwesome5 name="user-check" size={50} color="black" />
              </View>
            </View>
            <Text style={{ width: 100, textAlign: 'center' }} numberOfLines={5}>
              Download the app and use face recognition to verify if the user is still active
            </Text>
          </View>

          <View style={{ width: 'auto', alignItems: 'center' }}>
            <View
              style={{
                borderColor: 'black',
                borderWidth: 2,
                borderRadius: 20,
                width: 100,
                height: 100,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MaterialCommunityIcons name="bell-check" size={50} color="black" />
            </View>
            <Text style={{ width: 100, textAlign: 'center' }} numberOfLines={5}>
              After verification, wait for the admin to receive the ayuda
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}