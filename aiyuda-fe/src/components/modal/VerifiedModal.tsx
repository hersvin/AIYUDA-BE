import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Animated, Easing } from 'react-native';
import { COLORS, STYLES } from 'src';
import { Image } from 'expo-image';
import { ASSETS } from 'src/constants/Assets';

type VerifiedModalProps = {
    isVerifying: boolean;
}

export const VerifiedModal = ({
    isVerifying,
}: VerifiedModalProps) => {
  const styles = STYLES.ComponentLoader;
  const [onVisible, setVisible] = useState(false); // Start with false
  const scaleValue = new Animated.Value(0); // For scaling animation

  useEffect(() => {
    // Reset visibility when isVerifying changes
    if (isVerifying) {
      setVisible(true); // Show the modal when verification starts
    }
  }, [isVerifying]);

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
              source={ASSETS.iconVerified}
              cachePolicy={'disk'}
              contentFit="cover"
              style={styles.iconWrapper}
              transition={300}
            />
          </Animated.View>
          <Text style={styles.itemVerified}>Verified Successfully</Text>
        </View>
      </View>
    </Modal>
  );
};