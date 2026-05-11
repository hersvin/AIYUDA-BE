// Hersvin

import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { Shadow } from 'react-native-shadow-2';

import { STRINGS, STYLES } from 'src';
import { Utils } from 'src/utils/Utils';
import { PropsLoanLedgerItem } from 'src/types/Types';

const LoanLedgerItem: React.FC<PropsLoanLedgerItem> = ({ item, index, navigation }) => {
  const styles = STYLES.ComponentLoanLedgerItem(item);

  return (
    <Animatable.View animation={'fadeIn'} duration={500} style={styles.itemContainer} key={index}>
      <Shadow distance={2.5} offset={[1, 1]} style={styles.itemWrapper}>
        <View style={styles.dateRowWrapper}>
          <Text style={styles.currDateText}>{item.Name_LoanClassification}</Text>

          <View style={styles.rowWrapper}>
            {Utils.statusIcon(item.ID_DocStatus)}

            <Text style={styles.statusText}>{item.DocStatus}</Text>
          </View>
        </View>

        <View style={styles.bodyWrapper}>
          <View style={styles.rowWrapper}>
            <Text style={styles.boldText}>{STRINGS.cllnBalance}</Text>
            <Text style={styles.valueText}>
              {STRINGS.php}
              {Utils.amountFormat(item.Balance)}
            </Text>
          </View>

          <View style={styles.reasonWrapper}>
            <View style={styles.rowWrapper}>
              <Text style={styles.boldText}>{STRINGS.cllnDocumentNo}</Text>
              <Text style={styles.valueText}>{item.DocumentNo}</Text>
            </View>

            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate(STRINGS.pathLoanDetails, item)}
            >
              <Text style={styles.moreText}>{STRINGS.more}</Text>
              <Entypo name="chevron-small-right" size={18} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </Shadow>
    </Animatable.View>
  );
};

export default LoanLedgerItem;
