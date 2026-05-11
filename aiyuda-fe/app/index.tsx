import React, { useEffect, useState } from 'react'; // Add useState
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoaderPage from 'src/components/loader/LoaderPage';
import { UtilsFetch } from 'src/utils/UtilsFetch';

import { FONTS, COLORS, STRINGS } from '../src';
import { LoginAyuda } from 'app/auth/LoginAyuda';
import { Home } from 'app/ayudatabs/Home';
import { Ayuda } from 'app/ayudatabs/Ayuda';
import { Profile } from 'app/ayudatabs/Profile';
import Drawer from 'app/ayudatabs/Drawer';
import { EditPassword } from './ayudapages/EditPassword';
import { EditUsername } from './ayudapages/EditUsername';
import { ViewInformation } from './ayudapages/ViewInformation';
import PersonalInfo from './ayudapages/PersonalInfo';
import AboutUs from './ayudapages/AboutUs';
import { FaceComparisons } from './imagerecognition/Capture';
import AyudaInfo from './ayudapages/AyudaInfo';

const Index: React.FC = () => {
  const Stack = createStackNavigator();
  const Tab = createBottomTabNavigator();
  const [fontsLoaded] = FONTS();
  const [isVerified, setIsVerified] = useState(false); // State to track verification status

  LogBox.ignoreAllLogs();

  useEffect(() => {
    const fetchMemberVerification = async () => {
      const memberId = await AsyncStorage.getItem('ID');
      try {
        const response = await fetch(`http://192.168.1.3:8083/members/verified-members/${memberId}`); // Replace with your API URL
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        if (data.is_verified) {
          setIsVerified(true);
        }
      } catch (error) {
        console.error("Error fetching member verification:", error);
      }
    };

    fetchMemberVerification();
  }, []);

  useEffect(() => {
    UtilsFetch.interceptors();
  }, []);

  if (!fontsLoaded) {
    return <LoaderPage />;
  }

  const TabStack = () => {
    return (
      <Tab.Navigator
        screenOptions={({ route }) => ({
          lazy: true,
          headerShown: false,
          tabBarIconStyle: {},
          tabBarStyle: {},
          tabBarLabelStyle: {
            fontSize: 11,
            fontFamily: 'Inter_600SemiBold',
            marginTop: -2,
            marginBottom: 5,
          },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'add-circle-outline';

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Ayuda') {
              iconName = focused ? 'scan' : 'scan-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person-circle' : 'person-circle-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: COLORS.green,
          tabBarInactiveTintColor: COLORS.darkGray,
          unmountOnBlur: true,
        })}
        detachInactiveScreens
        initialRouteName={STRINGS.pathTabHome}
      >
        <Tab.Screen
          name="Home"
          component={Home}
          options={{ headerLeft: () => null }}
          initialParams={{ refresh: true }}
        />
        <Tab.Screen
          name="Ayuda"
          component={isVerified ? AyudaInfo : FaceComparisons} // Conditionally render AyudaInfo or FaceComparisons
        />
        <Tab.Screen name="Profile" component={Profile} />
      </Tab.Navigator>
    );
  };

  return (
    <NavigationContainer
      independent={true}
      children={
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            gestureEnabled: false,
            cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
            transitionSpec: {
              open: {
                animation: 'spring',
                config: {
                  stiffness: 600,
                  damping: 600,
                  mass: 4,
                  overshootClamping: false,
                  restDisplacementThreshold: 0.01,
                  restSpeedThreshold: 0.01,
                },
              },
              close: {
                animation: 'spring',
                config: {
                  stiffness: 600,
                  damping: 600,
                  mass: 4,
                  overshootClamping: false,
                  restDisplacementThreshold: 0.01,
                  restSpeedThreshold: 0.01,
                },
              },
            },
          }}
          initialRouteName="AyudaLogin"
        >
          <Stack.Screen name="AyudaLogin" key="AyudaLogin" component={LoginAyuda} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Tabs" component={TabStack} />
          <Stack.Screen name="Profile" component={Profile} />
          <Stack.Screen name="Ayuda" component={FaceComparisons} />
          <Stack.Screen name="AboutUs" component={AboutUs} />
          <Stack.Screen name="AyudaInfo" component={AyudaInfo} />
          <Stack.Screen name="EditPassword" component={EditPassword} />
          <Stack.Screen name="EditUsername" component={EditUsername} />
          <Stack.Screen name="ViewInfo" component={ViewInformation} />
          <Stack.Screen name="PersonalInfo" component={PersonalInfo} />
          <Stack.Screen
            name="Drawer"
            component={Drawer}
            options={{
              gestureDirection: 'horizontal-inverted',
            }}
          />
        </Stack.Navigator>
      }
    ></NavigationContainer>
  );
};

export default Index;