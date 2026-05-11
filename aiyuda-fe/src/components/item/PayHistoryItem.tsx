// Hersvin

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Shadow } from 'react-native-shadow-2';
import { Entypo } from '@expo/vector-icons';

import { STYLES, DateTimeUtils, STRINGS } from 'src';
import { Utils } from 'src/utils/Utils';
import { PropsPayHistoryItem } from 'src/types/Types';

const PayHistoryItem: React.FC<PropsPayHistoryItem> = ({ data, onHandleMore }) => {
  const styles = STYLES.ComponentPayHistoryItem;
  return (
    <View style={styles.container}>
      <Shadow distance={2.5} offset={[1.5, 1]} style={styles.shadowItem}>
        <Text style={styles.boldText}>{DateTimeUtils.dateDefaultToHalfMonthWord(data?.Date)}</Text>

        <Text style={styles.regularText}>
          {STRINGS.currency}
          {Utils.amountFormat(data?.NetPay)}
        </Text>

        <TouchableOpacity style={styles.row} onPress={() => onHandleMore()}>
          <Text style={styles.moreButtonText}>{STRINGS.more}</Text>
          <Entypo name="chevron-small-right" size={17} color="black" />
        </TouchableOpacity>
      </Shadow>
    </View>
  );
};

export default PayHistoryItem;
