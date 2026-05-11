import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, ParamListBase } from '@react-navigation/native';
import axios from 'axios';
import { Camera, CameraView } from 'expo-camera';
import { Image } from 'expo-image';
import { useNavigation } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import TabHeader from 'src/components/header/TabHeader';
import { COLORS } from 'src/index';
import AWS from 'aws-sdk';
import { Buffer } from 'buffer';
import LoaderRecognition from 'src/components/loader/LoaderRecognition';
import { VerifiedModal } from 'src/components/modal/VerifiedModal';
import { NotVerifiedModal } from 'src/components/modal/NotVerifiedModal';
import { API_BASE_URL } from 'src/config';

// Polyfill Buffer
global.Buffer = Buffer;

// Initialize AWS Rekognition
const rekognition = {};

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

export const FaceComparisons = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false); // Keep loading state for the spinner
  const cameraRef = useRef<CameraView | null>(null);
  const [blinkAnim] = useState(new Animated.Value(1));
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [url, setPhoto] = useState<ImageView>(ImageViewValue);
  const [similarity, setSimilarity] = useState<number | null>(null);
  const [errorMessage, setError] = useState<string | null>(null);
  const [member, setMember] = useState<any>();
  const [targetImageUrl, setTargetImageUrl] = useState<any>();
  const [isVerified, setIsVerified] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    const fetchMemberData = async () => {
      const memberId = await AsyncStorage.getItem('ID');
      try {
        // IP_Change
        const response = await axios.get(`${API_BASE_URL}/members/approved-members/${memberId}`);
        setMember(response.data);
        setTargetImageUrl(response.data?.photo);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchMemberData();
  }, []);

  useEffect(() => {
    const fetchMemberVerification = async () => {
      const memberId = await AsyncStorage.getItem('ID');
      try {
        const response = await fetch(`${API_BASE_URL}/members/verified-members/${memberId}`); // Replace with your API URL
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        if (data.is_verified) {
          setIsVerified(true);
        }
      } catch (error) {
        console.error('Error fetching member verification:', error);
      }
    };

    fetchMemberVerification();
  }, []);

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
      // Introduce a delay of 1.5 seconds
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const response = await axios.request(reqOptions);

      if (response.status === 200) {
        setIsVerified(true);
        navigation.navigate('Home');
      }
    } catch (error) {
      if (error.response) {
        console.error('Error updating member:', error.response.data);
        alert(`Error: ${error.response.data.message || error.response.data}`);
      } else {
        console.error('Request error:', error.message);
        alert('Failed to update member due to a network or server error.');
      }
    } finally {
      // Any cleanup code can go here
    }
  };

  // Reset state when the component mounts
  useEffect(() => {
    setPhoto(ImageViewValue);
    setSimilarity(null);
    setError(null);
  }, []);

  const fetchImageAsBytes = async (url: string): Promise<Uint8Array> => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(new Uint8Array(reader.result));
        } else {
          reject(new Error('Failed to read image as bytes'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsArrayBuffer(blob);
    });
  };

  const compareFaces = async (sourceImageBytes: Uint8Array, targetImageBytes: Uint8Array): Promise<number> => {
    const params = {
      SourceImage: { Bytes: sourceImageBytes },
      TargetImage: { Bytes: targetImageBytes },
      SimilarityThreshold: 0,
    };

    const response = await rekognition.compareFaces(params).promise();
    if (!response.FaceMatches || response.FaceMatches.length === 0) throw new Error('No face matches found');
    const similarity = response.FaceMatches[0].Similarity;
    if (similarity === undefined) throw new Error('Similarity score is undefined');
    if (similarity > 98) {
      verifyUser();
    }
    return similarity;
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      setIsLoading(true); // Show loading spinner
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

      try {
        // Capture the image with lower quality (e.g., 0.5 for 50% quality)
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.3 });
        if (photo) {
          setPhoto({
            uri: photo.uri,
            width: photo.width,
            height: photo.height,
          });

          // Fetch the captured image as raw bytes
          const sourceImageResponse = await fetch(photo.uri);
          const sourceImageBlob = await sourceImageResponse.blob();
          const sourceImageBytes = await blobToArrayBuffer(sourceImageBlob);

          // Fetch target image as raw bytes
          const targetImageBytes = await fetchImageAsBytes(targetImageUrl);

          // Compare faces
          const similarityScore = await compareFaces(sourceImageBytes, targetImageBytes);
          setSimilarity(similarityScore);
        }
      } catch (error) {
        setError('Failed to compare faces. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const blobToArrayBuffer = (blob: Blob): Promise<Uint8Array> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(new Uint8Array(reader.result));
        } else {
          reject(new Error('Failed to read blob as ArrayBuffer'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read blob'));
      reader.readAsArrayBuffer(blob);
    });
  };

  const resetCamera = () => {
    setPhoto(ImageViewValue);
    setSimilarity(null);
    setError(null);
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
      {url.uri === '' ? ( // If no photo has been taken, show the camera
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
        // If a photo has been taken, show the preview
        <View style={styles.previewView}>
          <TabHeader headerName={similarity !== null && similarity >= 98 ? 'Verified User' : 'Verifying User'} />
          <View style={styles.container}>
            <Image source={{ uri: url.uri }} style={{ height: '100%', width: '100%' }} />
            {similarity !== null && similarity >= 98 && (
              <View style={styles.loaderContainer}>
                <VerifiedModal isVerifying={true} />
              </View>
            )}

            {similarity !== null && similarity < 98 && (
              <View style={styles.loaderContainer}>
                <NotVerifiedModal isVerifying={true} type="Face Verification Failed">
                  <TouchableOpacity style={styles.retryButton} onPress={resetCamera}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                </NotVerifiedModal>
              </View>
            )}

            {errorMessage && (
              <View style={styles.loaderContainer}>
                <NotVerifiedModal isVerifying={true} type="No Face Detected!">
                  <TouchableOpacity style={styles.retryButton} onPress={resetCamera}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                  </TouchableOpacity>
                </NotVerifiedModal>
              </View>
            )}

            {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
            <TouchableOpacity style={styles.retryButton} onPress={resetCamera}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      {isLoading && (
        <View style={styles.loaderContainer}>
          <LoaderRecognition />
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  buttonContainer: {
    flex: 0.1,
    alignItems: 'center',
  },
  retry: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  button: {
    backgroundColor: COLORS.black,
    borderRadius: 5,
    padding: 10,
    shadowColor: 'green',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  text: {
    fontSize: 18,
    color: 'white',
  },
  previewView: {
    flex: 1,
  },
  verifiedContainer: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 5,
  },
  verifiedText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'green',
    textAlign: 'center',
  },
  similarityText: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 20,
    color: 'red',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: COLORS.black,
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  verifyingText: {
    marginTop: 20, // Add margin to separate the text from the loader
    fontSize: 16,
    color: COLORS.black,
  },
});
