import React from 'react';
import { Text, View } from 'react-native';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';

export const Steps = () => {
  return (
    <View style={{ display: 'flex', alignItems: 'center', paddingTop: 50 }}>
      <Text style={{ fontSize: 25, fontWeight: 600, paddingBottom: 30 }}>Step By Step</Text>

      <View style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 10 }}>
        <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-evenly' }}>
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
};
