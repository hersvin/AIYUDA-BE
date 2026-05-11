import { FontAwesome } from '@expo/vector-icons';
import { AyudaClaims } from 'app/ayudacomponents/AyudaClaims';
import CustomCarousel from 'app/ayudacomponents/CustomCarousel';
import { useNavigation } from 'expo-router';
import React from 'react';
import { StatusBar, TouchableOpacity, View, StyleSheet, ScrollView} from 'react-native';
import { COLORS, STRINGS } from 'src';

export const Home = () => {
  const carouselData = [
    { id: '1', imageUrl: require('../../src/assets/images/akap-1.jpg') },
    { id: '2', imageUrl: require('../../src/assets/images/akap-dswd.webp') },
    { id: '3', imageUrl: require('../../src/assets/images/akap-dswd-2.webp') },
  ];

  const navigation = useNavigation();

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
    <View style={{ flex: 1, paddingTop: 50, paddingHorizontal: 20 }}>
      <StatusBar backgroundColor="#abf97b" barStyle="dark-content" />
      <TouchableOpacity onPress={() => navigation.navigate(STRINGS.pathDrawer as never)}>
        <FontAwesome name="align-left" size={25} color={COLORS.green} />
      </TouchableOpacity>

      <CustomCarousel data={carouselData} />
      <AyudaClaims />
    </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
});