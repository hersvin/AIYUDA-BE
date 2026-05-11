// Hersvin

import React, { memo } from 'react';
import { Entypo } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';

import { COLORS, STYLES, DateTimeUtils, STRINGS } from 'src';
import { PropsApprovalsItem } from 'src/types/Types';
import { Utils } from 'src/utils/Utils';

const ApprovalsItem: React.FC<PropsApprovalsItem> = ({ data, onPanel, navigation }) => {
  const styles = STYLES.ComponentApprovalsItem;

  const DisplayDateValue = () => {
    return (
      <Text style={styles.regularText}>
        {DateTimeUtils.dateCheckToday(data?.filing?.dateTransaction)
          ? STRINGS.today
          : DateTimeUtils.dateCheckYesterday(data?.filing?.dateTransaction)
            ? STRINGS.yesterday
            : DateTimeUtils.dateDefaultToWord(data?.filing?.dateTransaction)}
      </Text>
    );
  };

  const DisplayItemContent = () => {
    const content = Utils.itemApprovalsContent(data, onPanel);

    return (
      <React.Fragment>
        <Text style={styles.regularText}>{content[0]}</Text>

        <Text style={styles.valueText} numberOfLines={1}>
          {content[1]}
        </Text>
      </React.Fragment>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.itemView}>
        <Text style={styles.boldText}>{data.name}</Text>

        <View style={styles.rowView}>
          <Text style={styles.regularText}>{STRINGS.cllnDate}</Text>

          <DisplayDateValue />
        </View>

        <View style={styles.rowSpaceView}>
          <View style={styles.rowView}>
            <DisplayItemContent />
          </View>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate(STRINGS.pathRequestDetails, {
                data: data,
                onPanel: onPanel,
                isSecondary: true,
              })
            }
            style={styles.moreButton}
          >
            <Entypo name="chevron-right" size={21} color={COLORS.darkGray} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default memo(ApprovalsItem);
