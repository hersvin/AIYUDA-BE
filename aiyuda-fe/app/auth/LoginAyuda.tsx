import { Entypo } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, ParamListBase } from '@react-navigation/native';
import axios from 'axios';
import { Image } from 'expo-image';
import { useNavigation } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_BASE_URL } from 'src/config';
import { COLORS, STRINGS, STYLES, ASSETS } from 'src/index';

export const LoginAyuda = () => {
  const styles = STYLES.Login;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const navigation = useNavigation<NavigationProp<ParamListBase>>();

  const [show, showPassword] = useState<boolean>(false);
  const onToggleShowPassword = async () => {
    showPassword(!show);
  };

  const handleChange = async () => {
    const data = {
      username: username,
      password: password,
    };

    let reqOptions = {
      // IP_Change
      url: `${API_BASE_URL}/members/approved_members/login`,
      method: 'POST',
      data: data,
    };

    try {
      const response = await axios.request(reqOptions);
      await AsyncStorage.setItem('ID', response.data.member.id.toString());
      navigation.navigate('Tabs');
    } catch (error) {
      if (error.response) {
        console.error('Error updating member:', error.response.data);
        alert(`Error: ${error.response.data.message || error.response.data}`);
      } else {
        console.error('Request error:', error.message);
        alert('Failed to update member due to a network or server error.');
      }
    }
  };

  return (
    <React.Fragment>
      <StatusBar backgroundColor={COLORS.clearWhite} barStyle="dark-content" />
      <View style={styles.container}>
        <Image
            source={ASSETS.logo}
            style={styles.logo}
            onLoadStart={() => <ActivityIndicator size={'large'} />}
            contentFit="contain"
          />
        <View style={styles.wrapper}>
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                onChangeText={setUsername}
                value={username}
                placeholder={STRINGS.placeholderUsername}
                placeholderTextColor={COLORS.lighterGray}
              />
            </View>

            <View style={[styles.inputWrapper, { marginHorizontal: 10 }]}>
              <TextInput
                style={styles.textInput}
                onChangeText={setPassword}
                value={password}
                secureTextEntry={!show}
                placeholder={STRINGS.placeholderPassword}
                placeholderTextColor={COLORS.lighterGray}
              />

              <Entypo
                name={show ? 'eye' : 'eye-with-line'}
                size={24}
                color={COLORS.darkGray}
                onPress={onToggleShowPassword}
              />
            </View>

            <TouchableOpacity style={styles.loginBtn} onPress={handleChange}>
              <Text style={styles.loginText}>{STRINGS.logIn}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </React.Fragment>
  );
};
