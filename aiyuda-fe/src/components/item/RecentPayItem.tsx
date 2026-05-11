// Hersvin

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Shadow } from 'react-native-shadow-2';
import { Entypo } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { STYLES, STRINGS, DateTimeUtils, ASSETS } from 'src';
import { Utils } from 'src/utils/Utils';
import { PropsRecentPayItem } from 'src/types/Types';

const RecentPayItem: React.FC<PropsRecentPayItem> = ({ data, onHandleMore }) => {
  const styles = STYLES.ComponentRecentPayItem;

  return (
    <View style={styles.topView}>
      <Shadow distance={3} offset={[1.5, 1.5]} style={styles.shadowView}>
        <View style={styles.rowView}>
          <Image source={ASSETS.iconPay} style={{ width: 55, height: 55 }} />

          <View style={{ marginLeft: 20 }}>
            <Text style={styles.recentPayText}>{STRINGS.recentPayTitle}</Text>
            <Text>{DateTimeUtils.dateDefaultToHalfMonthWord(data?.Date)}</Text>
          </View>
        </View>

        <View style={[styles.rowView, { marginTop: 10 }]}>
          <View>
            <View style={styles.netpayView}>
              <Text style={styles.netpayText}>{STRINGS.recentPayRowI}</Text>

              <Text style={styles.netpayValue}>
                {STRINGS.php}
                {Utils.amountFormat(data?.NetPay)}
              </Text>
            </View>

            <View style={styles.grosspayView}>
              <Text style={styles.grosspayText}>{STRINGS.recentPayRowII}</Text>

              <Text style={styles.amountText}>{Utils.amountFormat(data?.GrossPay)}</Text>
            </View>

            <View style={styles.deductionsView}>
              <Text style={styles.deductionsText}>{STRINGS.recentPayRowIII}</Text>
              <Text style={styles.amountText}>{Utils.amountFormat(data?.Deductions)}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.topMoreButton} onPress={() => onHandleMore()}>
            <View style={styles.row}>
              <Text style={styles.moreText}>{STRINGS.more}</Text>
              <Entypo name="chevron-small-right" size={20} color="black" />
            </View>
          </TouchableOpacity>
        </View>
      </Shadow>
    </View>
  );
};

export default RecentPayItem;
