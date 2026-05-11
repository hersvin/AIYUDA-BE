import { Entypo, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SettingsDiv } from 'app/ayudacomponents/SettingsDiv';
import axios from 'axios';
import { Image } from 'expo-image';
import { useNavigation } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Alert, Button, Modal, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { COLORS, STYLES } from 'src';
import TabHeader from 'src/components/header/TabHeader';
import Loader from 'src/components/loader/Loader';
import { API_BASE_URL } from 'src/config';

export const Profile = () => {
  const [member, setMember] = useState<any>();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [open, changePassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPassword] = useState('');
  const [show, showPassword] = useState<boolean>(false);

  const handleSave = async () => {
    const memberId = await AsyncStorage.getItem('ID');
    try {
      const response = await axios.put(`${API_BASE_URL}/members/approved-members/${memberId}/email`, {
        email: email,
      });

      if (response.status === 200) {
        Alert.alert('Success', response.data.message);
        setModalVisible(false);
        setEmail('');
      }
    } catch (error) {
      console.error('Error updating email:', error);
      Alert.alert('Error', 'An error occurred while updating the email');
    }
  };

  const handleChange = async () => {
    const memberId = await AsyncStorage.getItem('ID');
    try {
      // IP_Change
      const response = await axios.put(
        `${API_BASE_URL}/members/approved-members/${memberId}/change-password`,
        {
          oldPassword: password,
          newPassword: newPassword,
        },
      );

      if (response.status === 200) {
        Alert.alert('Success', response.data.message);
        changePassword(false);
        setPassword('');
        setNewPassword('');
      }
    } catch (error) {
      console.error('Error updating email:', error);
      Alert.alert(`Error: ${error.response.data.message || error.response.data}`);
    }
  };
  const onToggleShowPassword = async () => {
    showPassword(!show);
  };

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
    const intervalId = setInterval(fetchData, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const styles = STYLES.ComponentPersonal;
  return (
    <React.Fragment>
      {member ? (
        <View style={{ flex: 1 }}>
          <StatusBar backgroundColor="#abf97b" barStyle="dark-content" />
          <TabHeader headerName="Profile" />
          <Animatable.View animation={'fadeIn'} duration={900} style={styles.container}>
            <View style={styles.topView}>
              <View style={styles.imageView}>
                <View style={styles.wrapper}>
                  <Image
                    source={{ uri: member.photo }}
                    cachePolicy={'disk'}
                    contentFit="cover"
                    style={styles.image}
                    transition={300}
                  />
                </View>
              </View>

              <Text style={styles.nameText}>{member.full_name}</Text>
              <Text style={styles.subText}>{member.phone}</Text>
              <Text style={styles.subText}>{member.address}</Text>
            </View>
            <View style={styles.bodyView} />

            <View style={{ width: '100%', height: 400, padding: 50 }}>
              <View
                style={{
                  backgroundColor: '#f0f0f8',
                  width: '100%',
                  height: 'auto',
                  borderRadius: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 30,
                  gap: 30,
                }}
              >
                <SettingsDiv
                  label="Username"
                  value={member.username}
                  icon={<FontAwesome name="user" size={30} color="#e996ff" />}
                  onClick={() => setModalVisible(true)}
                />
                <SettingsDiv
                  label="Password"
                  value="**********"
                  icon={<FontAwesome name="lock" size={30} color="#96fffd" />}
                  onClick={() => changePassword(true)}
                />
                <SettingsDiv
                  label="Information"
                  value="Name, Birthday, etc."
                  icon={<FontAwesome name="info-circle" size={30} color="#b9ff96" />}
                  onClick={() => {
                    navigation.navigate('PersonalInfo' as never);
                  }}
                />
              </View>
            </View>
          </Animatable.View>
        </View>
      ) : (
        <Loader />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={style.modalContainer}>
          <View style={style.modalView}>
            <Text style={style.modalText}>Edit Username</Text>
            <View style={[style.inputWrapper, { marginHorizontal: 10 }]}>
              <TextInput
                style={style.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter new username"
                placeholderTextColor={COLORS.lighterGray}
              />
            </View>
            <View style={style.buttonContainer}>
              <Button title="Save" color="green" onPress={handleSave} />
              <Button title="Cancel" color="red" onPress={() => setModalVisible(false)} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal animationType="slide" transparent={true} visible={open} onRequestClose={() => changePassword(false)}>
        <View style={style.modalContainer}>
          <View style={style.modalView}>
            <Text style={style.modalText}>Change Password</Text>
            <View style={[style.inputWrapper, { marginHorizontal: 10 }]}>
              <TextInput
                style={style.textInput}
                onChangeText={setPassword}
                value={password}
                secureTextEntry={!show}
                placeholder="Old Password"
                placeholderTextColor={COLORS.lighterGray}
              />

              <Entypo
                name={show ? 'eye' : 'eye-with-line'}
                size={24}
                color={COLORS.darkGray}
                onPress={onToggleShowPassword}
              />
            </View>
            <View style={[style.inputWrapper, { marginHorizontal: 10 }]}>
              <TextInput
                style={style.textInput}
                onChangeText={setNewPassword}
                value={newPassword}
                secureTextEntry={!show}
                placeholder="New Password"
                placeholderTextColor={COLORS.lighterGray}
              />

              <Entypo
                name={show ? 'eye' : 'eye-with-line'}
                size={24}
                color={COLORS.darkGray}
                onPress={onToggleShowPassword}
              />
            </View>
            <View style={[style.inputWrapper, { marginHorizontal: 10 }]}>
              <TextInput
                style={style.textInput}
                onChangeText={setConfirmPassword}
                value={confirmPass}
                secureTextEntry={!show}
                placeholder="Confirm New Password"
                placeholderTextColor={COLORS.lighterGray}
              />

              <Entypo
                name={show ? 'eye' : 'eye-with-line'}
                size={24}
                color={COLORS.darkGray}
                onPress={onToggleShowPassword}
              />
            </View>
            <View style={style.buttonContainer}>
              <Button title="Save Password" color="green" onPress={handleChange} />
              <Button title="Cancel" color="red" onPress={() => changePassword(false)} />
            </View>
          </View>
        </View>
      </Modal>
    </React.Fragment>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wrapper: {
    flex: 1,
  },

  logo: {
    width: 230,
    height: 100,
    marginBottom: 20,
  },

  inputContainer: {
    margin: 10,
    padding: 20,
    flex: 1,
    marginTop: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.clearWhite,
    borderRadius: 30,
    marginBottom: 15,

    elevation: 5,
    shadowColor: COLORS.darkGray,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },

  textInput: {
    width: '100%',
    fontFamily: 'Inter_400Regular',
    color: COLORS.darkGray,
  },

  loginBtn: {
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    alignSelf: 'center',
    width: 160,
    padding: 15,
    borderRadius: 50,
    marginTop: 70,

    elevation: 5,
    shadowColor: COLORS.darkGray,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },

  loginText: {
    color: COLORS.clearWhite,
    fontSize: 15,
    textTransform: 'uppercase',
    fontFamily: 'Inter_800ExtraBold',
  },

  forgotBtn: {
    alignSelf: 'center',
  },

  forgotText: {
    fontFamily: 'Inter_400Regular',
  },

  textFooter: {
    textAlign: 'center',
    color: COLORS.darkGray,
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    marginTop: 30,
    // marginBottom: paddingIOS ? 30 : 10,
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 99,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 18,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 15,
    width: '100%',
    paddingHorizontal: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 5,
    justifyContent: 'flex-end',
    width: '100%',
  },
});
