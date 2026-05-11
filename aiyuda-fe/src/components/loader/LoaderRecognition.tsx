// Hersvin

import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, ActivityIndicator } from 'react-native';

import { COLORS, STYLES } from 'src';

const LoaderRecognition: React.FC = () => {
  const styles = STYLES.ComponentLoader;
  const [onVisibile, setVisible] = useState(true);

  const onHandleClose = () => {
    setVisible(false);
  };

  return (
    <React.Fragment>
      <Modal
        transparent={true}
        visible={onVisibile}
        animationType="fade"
        // onRequestClose={onHandleClose}
      >
        <View style={styles.modalView}>
          <View style={styles.modalWrapper}>
            <ActivityIndicator size={'large'} color={COLORS.darkGray} />
            <Text>Verifying...</Text>
          </View>
        </View>
      </Modal>
    </React.Fragment>
  );
};

export default LoaderRecognition;
