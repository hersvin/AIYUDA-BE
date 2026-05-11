import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, ParamListBase } from '@react-navigation/native';
import axios from 'axios';
import { Camera, CameraView } from 'expo-camera';
import { Image } from 'expo-image';
import { useNavigation } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import PageHeader from 'src/components/header/PageHeader';
import TabHeader from 'src/components/header/TabHeader';
import Loader from 'src/components/loader/Loader';
import { API_BASE_URL } from 'src/config';
import { COLORS, STRINGS } from 'src/index';

type ImageView = {
  uri: string;
  width: number;
  height: number;
};

const ImageViewValue = {
  uri: '',
  width: 0,
  height: 0,
};

export const Ayuda = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [blinkAnim] = useState(new Animated.Value(1));
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [url, setPhoto] = useState<ImageView>(ImageViewValue);

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  (async () => {
    const memberId = await AsyncStorage.getItem('ID');
    // setLoading(false);
    try {
      // IP_Change
      const response = await axios.get(`${API_BASE_URL}/members/approved_members/${memberId}/verify`);
      setLoading(response.data.response.is_verified);
      console.log(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
    }
  })();

  const verifyUser = async () => {
    const memberId = await AsyncStorage.getItem('ID');
    const data = {
      id: memberId,
      is_verified: true,
      photo: url.uri,
    };

    let reqOptions = {
      // IP_Change
      url: `${API_BASE_URL}/members/approved_members/verify`,
      method: 'POST',
      data: data,
    };

    try {
      const response = await axios.request(reqOptions);

      console.log('Member Verified successfully:', response.data);
      alert('Member Verified successfully!');
      setTimeout(() => {
        setLoading(false);
        setIsLoading(false);
      }, 4000);
    } catch (error) {
      if (error.response) {
        console.error('Error updating member:', error.response.data);
        alert(`Error: ${error.response.data.message || error.response.data}`);
      } else {
        console.error('Request error:', error.message);
        alert('Failed to update member due to a network or server error.');
      }
    } finally {
      setLoading(false);
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      setIsLoading(true);
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.5, // Reduce opacity
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      const photo = (await cameraRef.current.takePictureAsync()) as ImageView;
      setPhoto(photo);
      verifyUser();
      console.log(url.uri);
    }
  };

  if (hasPermission === null) {
    return (
      <View>
        <Text>Requesting for camera permission</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View>
        <Text>No access to camera</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: blinkAnim }]}>
      <StatusBar backgroundColor="#abf97b" barStyle="light-content" />
      {loading === true ? (
        <View style={styles.previewView}>
          <TabHeader headerName="Verified User" />
          <View style={styles.containerOne}>
            <Text style={styles.titleText}>You're Already Verified</Text>
            <Text style={styles.descriptionText}>Please wait for the admin announcement to claim your ayuda.</Text>
          </View>
        </View>
      ) : (
        <>
          {url.uri === '' ? (
            <CameraView style={styles.camera} ref={cameraRef} facing="front">
              <View style={styles.buttonContainer}>
                <Animated.View style={[styles.button, { opacity: blinkAnim }]}>
                  <TouchableOpacity onPress={takePicture}>
                    <Text style={styles.text}> Snap </Text>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </CameraView>
          ) : (
            <View style={styles.previewView}>
              <TabHeader headerName="Verifying User" />

              <View style={styles.container}>
                <Image source={{ uri: url.uri }} style={{ height: '100%', width: '100%' }} resizeMode="contain" />
              </View>
            </View>
          )}
          {isLoading && <Loader />}
        </>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerOne: {
    height: '90%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  titleText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  camera: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  buttonContainer: {
    flex: 0.1,
    alignItems: 'center',
  },
  button: {
    backgroundColor: COLORS.black,
    borderRadius: 5,
    padding: 10,
    shadowColor: 'green', // Green shadow
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5, // For Android shadow
  },
  text: {
    fontSize: 18,
    color: 'white',
  },
  previewView: {
    flex: 1,
  },
});
