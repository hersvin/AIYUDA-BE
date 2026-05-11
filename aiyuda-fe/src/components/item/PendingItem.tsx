// Hersvin

import { Entypo } from '@expo/vector-icons';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Shadow } from 'react-native-shadow-2';

import { STYLES, DateTimeUtils, COLORS, STRINGS } from 'src';
import { PropsPendingItem } from 'src/types/Types';

const PendingItem: React.FC<PropsPendingItem> = ({ item, index, lastIndex }) => {
  const styles = STYLES.ComponentPendingItem(index, lastIndex);

  return (
    <View style={styles.itemContainer}>
      <View style={styles.dateRowWrapper}>
        <Text style={styles.statusText}>{item.DocumentNo}</Text>

        <Text style={styles.currDateText}>{DateTimeUtils.dateDefaultToHalfMonthWord(item.DateFiled)}</Text>
      </View>

      <View style={styles.bodyWrapper}>
        <View style={styles.rowWrapper}>
          <Text style={styles.boldText}>Applied Date/s: </Text>

          <Text style={styles.valueText}>{DateTimeUtils.twoDateRangeFormat(item.DateFrom, item.DateTo)}</Text>
        </View>
        <TouchableOpacity>
          <Entypo name="chevron-right" size={21} color={COLORS.darkGray} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PendingItem;
