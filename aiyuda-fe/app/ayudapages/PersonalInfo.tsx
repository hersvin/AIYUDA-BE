import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import PageHeader from 'src/components/header/PageHeader';
import Loader from 'src/components/loader/Loader';
import { API_BASE_URL } from 'src/config';

export default function PersonalInfo() {
  const [member, setMember] = React.useState<any>();
  const [loading, setLoading] = React.useState<boolean>(false);
  const [livingArrangement, setLA] = React.useState<string>('');
  const [existingIllness, setEI] = React.useState<string>('');
  const [disability, setDis] = React.useState<string>('');
  const [address, setAdd] = React.useState<string>('');
  const [phone, setPhone] = React.useState<string>('');

  (async () => {
    const memberId = await AsyncStorage.getItem('ID');
    setLoading(false);
    try {
      // IP_Change
      const response = await axios.get(`${API_BASE_URL}/members/approved-members/${memberId}`);
      setMember(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
    }
  })();

  const handleChange = async () => {
    const memberId = await AsyncStorage.getItem('ID');
    const data = {
      address: address,
      phone: phone,
      living_arrangement: livingArrangement,
      existing_illness: existingIllness,
      disability: disability,
    };

    let reqOptions = {
      // IP_Change
      url: `${API_BASE_URL}/members/approved_members/${memberId}/personal`,
      method: 'PUT',
      data: data,
    };

    try {
      const response = await axios.request(reqOptions);

      console.log('Member updated successfully:', response.data);
      alert('Member updated successfully!');
      setAdd('');
      setPhone('');
      setLA('');
      setEI('');
      setDis('');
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
      {loading === true ? (
        <Loader />
      ) : (
        <>
          <PageHeader name="Update Personal Information" />
          <View style={styles.container}>
            <View style={{ gap: 20 }}>
              <View style={{ gap: 2 }}>
                <Text>Full Name</Text>
                <TextInput editable={false} style={styles.input} value={member?.full_name} />
              </View>
              <View style={{ gap: 2 }}>
                <Text>
                  Address<Text style={{ color: 'red' }}>*</Text>
                </Text>
                <TextInput style={styles.input} onChangeText={setAdd} value={address} placeholder={member?.address} />
              </View>

              <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
                <View style={{ gap: 2, width: '45%' }}>
                  <Text>Birthday</Text>
                  <TextInput editable={false} style={styles.input} value={member?.dob} />
                </View>
                <View style={{ gap: 2, width: '45%' }}>
                  <Text>Birthplace</Text>
                  <TextInput editable={false} style={styles.input} value="Metro Manila" />
                </View>
              </View>
              <View style={{ flexDirection: 'row', width: '100%', justifyContent: 'space-between' }}>
                <View style={{ gap: 2, width: '45%' }}>
                  <Text>Age</Text>
                  <TextInput editable={false} style={styles.input} value="22" />
                </View>
                <View style={{ gap: 2, width: '45%' }}>
                  <Text>Gender</Text>
                  <TextInput editable={false} style={styles.input} value={member?.gender} />
                </View>
              </View>
              <View style={{ gap: 2 }}>
                <Text>
                  Contact Number<Text style={{ color: 'red' }}>*</Text>
                </Text>
                <TextInput style={styles.input} onChangeText={setPhone} value={phone} placeholder={member?.phone!} />
              </View>
              <View style={{ gap: 2 }}>
                <Text>
                  Living Arrangement<Text style={{ color: 'red' }}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setLA}
                  value={livingArrangement}
                  placeholder={member?.living_arrangement}
                />
              </View>
              <View style={{ gap: 2 }}>
                <Text>
                  Existing Illness<Text style={{ color: 'red' }}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setEI}
                  value={existingIllness}
                  placeholder={`${member?.existing_illness}`}
                />
              </View>
              <View style={{ gap: 2 }}>
                <Text>
                  With Disability<Text style={{ color: 'red' }}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  onChangeText={setDis}
                  value={disability}
                  placeholder={`${member?.disability}`}
                />
              </View>
            </View>
            <View style={{ width: '100%', display: 'flex', flexDirection: 'row-reverse' }}>
              <TouchableOpacity style={styles.button} onPress={handleChange}>
                <Text style={styles.buttonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </React.Fragment>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 15,
    height: '85%',
    padding: 10,
    justifyContent: 'space-between',
  },
  input: {
    height: 40,
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
  },
  button: {
    paddingHorizontal: 5,
    backgroundColor: 'green',
    height: 40,
    width: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  buttonText: { color: 'white', fontSize: 18, fontFamily: 'Inter_700Bold' },
});
