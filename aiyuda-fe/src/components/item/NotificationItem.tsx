// Hersvin

import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Octicons, Entypo } from '@expo/vector-icons';
import DashedLine from 'react-native-dashed-line';

import { COLORS, STYLES, DateTimeUtils } from 'src';
import { PropsNotificationItem, TypeSchemaNotification } from 'src/types/Types';

const NotificationItem: React.FC<PropsNotificationItem> = ({ item, index, onHandlePress, navigation }) => {
  const styles = STYLES.ComponentNotificationItem(item);

  return (
    <React.Fragment>
      <TouchableOpacity style={styles.innerContent} onPress={() => onHandlePress(/* item, index */)}>
        {item.isReaded === 0 && (
          <Octicons name="dot-fill" size={15} color={COLORS.powderBlue} style={{ marginRight: 15 }} />
        )}

        <View style={styles.contentWrapper}>
          <View style={styles.topContentWrapper}>
            <Text style={styles.contentTitle}>{item.name}</Text>
            <Text style={styles.contentDate}>{DateTimeUtils.dateDefaultToHalfMonthWord(item!.date)}</Text>
          </View>

          <View style={styles.bodyContentWrapper}>
            <Text numberOfLines={2} style={styles.description}>
              {item.message}
            </Text>

            <Entypo name="dots-three-horizontal" size={17} style={{ paddingTop: 20 }} color={COLORS.darkGray} />
          </View>
        </View>
      </TouchableOpacity>

      <DashedLine
        dashLength={10}
        dashColor={COLORS.lighterGray}
        dashGap={5}
        dashThickness={1}
        style={styles.dashLine}
      />
    </React.Fragment>
  );
};

export default memo(NotificationItem);
