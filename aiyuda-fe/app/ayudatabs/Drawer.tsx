// HRDotNet-Mobile
// Designed by : Alex Diane Vivienne Candano
// Developed by: Patrick William Quintana Lofranco

import { AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import { ASSETS, COLORS, STRINGS, STYLES } from 'src';
import { TypeNavStack, TypeObjectValues } from 'src/types/Types';

const Drawer: React.FC<TypeNavStack> = ({ navigation }) => {
  const styles = STYLES.Drawer;

  const onHandlePress = (page: string) => {
    navigation.navigate(page);
  };

  const onHandleLogout = async () => {
    await AsyncStorage.multiRemove(['ID']);
    navigation.navigate('AyudaLogin');
  };

  const data: TypeObjectValues[] = [
    {
      navigate: undefined,
      image: ASSETS.iconPrivacy,
      title: 'Help Desk',
    },
    {
      navigate: () => navigation.navigate('AboutUs'),
      image: ASSETS.iconAbout,
      title: STRINGS.drawerTitleIII,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <Text style={styles.textHeader}>AI-Yuda</Text>

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AntDesign name="arrowright" size={30} color={COLORS.black} />
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 20 }}>
        <FlatList
          data={data}
          windowSize={10}
          keyExtractor={(index) => index.toString()}
          renderItem={({ item, index }: { item: TypeObjectValues; index: number }) => (
            <TouchableOpacity key={index} style={styles.button} onPress={item.navigate ? item.navigate : undefined}>
              <Image source={item.image} style={{ height: 30, width: 30 }} />

              <Text style={styles.textButton}>{item.title}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <TouchableOpacity style={styles.logOutButton} onPress={onHandleLogout}>
        <Text style={styles.logOutText}>{STRINGS.logOut}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Drawer;
