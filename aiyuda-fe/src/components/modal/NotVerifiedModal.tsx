import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Easing } from 'react-native';
import { COLORS, STYLES } from 'src';
import { Image } from 'expo-image';
import { ASSETS } from 'src/constants/Assets';
import { NavigationProp, ParamListBase } from '@react-navigation/native';
import { useNavigation } from 'expo-router';

type VerifiedModalProps = {
    isVerifying: boolean;
    type: string;
    children?: React.ReactNode;
}

export const NotVerifiedModal = ({
    isVerifying,
    type,
    children
}: VerifiedModalProps) => {
  const styles = STYLES.ComponentLoader;
  const [onVisible, setVisible] = useState(false); // Start with false
  const scaleValue = new Animated.Value(0); // For scaling animation
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  
  useEffect(() => {
    // Reset visibility when isVerifying changes
    if (isVerifying) {
      setVisible(true); // Show the modal when verification starts
    }
  }, [isVerifying]);

  const handleReload = () => {
    navigation.navigate('FaceComparisons');
  }

  useEffect(() => {
    if (onVisible) {
      // Reset scaleValue to 0 before starting the animation
      scaleValue.setValue(0);

      // Start the animation when the modal is visible
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.elastic(1.5), // Bouncy effect
        useNativeDriver: true,
      }).start();
    }
  }, [onVisible]);

  const onHandleClose = () => {
    setVisible(false); // Close the modal
  };

  return (
    <Modal
      transparent={true}
      visible={onVisible}
      animationType="fade"
      onRequestClose={onHandleClose}
    >
      <View style={styles.modalView}>
        <View style={styles.modalWrapper}>
          {/* Animated Verified Icon */}
          <Animated.View
            style={{
              transform: [{ scale: scaleValue }], // Apply scaling animation
            }}
          >
            <Image
              source={ASSETS.iconNotVerified}
              cachePolicy={'disk'}
              contentFit="cover"
              style={styles.iconWrapper}
              transition={300}
            />
          </Animated.View>
          <Text style={styles.itemNotVerified}>{type}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
};