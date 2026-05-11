import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from 'src/index';
interface SettingsProp {
  label: string;
  value?: string;
  icon?: React.ReactNode;
  edit?: 'chevron-right' | 'pencil-outline';
  onClick?: () => void;
}
export const SettingsDiv = ({ label, value, icon, edit = 'pencil-outline', onClick }: SettingsProp) => {
  return (
    <View
      style={{
        justifyContent: 'space-between',
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'row',
      }}
    >
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            backgroundColor: 'white',
            borderRadius: 50,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5,
          }}
        >
          {icon}
        </View>
        <View style={{}}>
          <Text style={{ fontSize: 18, fontWeight: 600 }}>{label}</Text>
          <Text style={{ fontSize: 12, fontWeight: 300, color: COLORS.black }}>{value}</Text>
        </View>
      </View>
      <MaterialCommunityIcons name={edit} size={24} color="black" onPress={onClick} />
    </View>
  );
};
