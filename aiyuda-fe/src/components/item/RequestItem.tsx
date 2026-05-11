// Hersvin

import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import { Shadow } from 'react-native-shadow-2';

import { STYLES, STRINGS, DateTimeUtils } from 'src';
import { Utils } from 'src/utils/Utils';
import { PropsRequestItem } from 'src/types/Types';

const RequestItem: React.FC<PropsRequestItem> = ({ onPanel, data, navigation }) => {
  const styles = STYLES.ComponentRequestItem(data?.filing?.filingStatus?.name);

  return (
    <View style={styles.itemContainer}>
      <Shadow distance={5} offset={[4, 1]} style={styles.itemWrapper}>
        <View style={styles.dateRowWrapper}>
          <Text style={styles.titleText}>
            {DateTimeUtils.dateCheckToday(data?.filing?.dateTransaction)
              ? STRINGS.today
              : DateTimeUtils.dateCheckYesterday(data?.filing?.dateTransaction)
                ? STRINGS.yesterday
                : DateTimeUtils.dateDefaultToWord(data?.filing?.dateTransaction)}
          </Text>

          <View style={styles.rowWrapper}>
            {Utils.statusIcon(data?.filing?.filingStatus?.id!)}
            <Text style={styles.titleText}>{data?.filing?.filingStatus?.name}</Text>
          </View>
        </View>

        <View style={styles.bodyWrapper}>
          <View style={styles.rowWrapper}>
            <Text style={styles.boldText}>
              {onPanel == 0
                ? STRINGS.cllnRequestedSched
                : onPanel == 1
                  ? STRINGS.cllnLocation
                  : onPanel == 2
                    ? STRINGS.cllnOvertimeHours
                    : onPanel == 3
                      ? STRINGS.cllnOffsetHours
                      : onPanel == 4
                        ? STRINGS.cllnType
                        : onPanel == 5
                          ? STRINGS.cllnLogType
                          : null}
            </Text>

            <Text style={styles.valueText} numberOfLines={1}>
              {onPanel == 0
                ? data?.filing?.requested?.name
                : onPanel == 1
                  ? data?.filing?.location?.name
                  : onPanel == 2 || onPanel == 3
                    ? DateTimeUtils.twoTimeRangeFormat(
                        DateTimeUtils.timeWithSeconds(data?.filing?.requested?.dateFrom!),
                        DateTimeUtils.timeWithSeconds(data?.filing?.requested?.dateTo!),
                      )
                    : onPanel == 4
                      ? data?.filing?.leaveParameter?.name
                      : onPanel == 5
                        ? data?.filing?.logType?.name
                        : null}
            </Text>
          </View>

          <View style={styles.reasonWrapper}>
            <View style={styles.rowWrapper}>
              <Text style={styles.boldText}>{onPanel == 5 ? STRINGS.cllnLogTime : STRINGS.cllnDateFiled}</Text>

              <Text style={styles.valueText} numberOfLines={1}>
                {onPanel == 0 || onPanel == 4
                  ? DateTimeUtils.twoDateRangeFormat(
                      (data?.filing?.dateFiled as { dateFrom: string; dateTo: string })?.dateFrom!,
                      (data?.filing?.dateFiled as { dateFrom: string; dateTo: string })?.dateTo!,
                    )
                  : onPanel == 2 || onPanel == 3
                    ? DateTimeUtils.dateDefaultToWord(data?.filing?.dateFiled as string)
                    : onPanel == 5
                      ? DateTimeUtils.timeSecondsToUnits(data?.filing?.timeInOut!)
                      : DateTimeUtils.twoDateRangeFormat(
                          (data?.filing?.dateRange as { dateFrom: string; dateTo: string })?.dateFrom!,
                          (data?.filing?.dateRange as { dateFrom: string; dateTo: string })?.dateTo!,
                        )}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate(STRINGS.pathRequestDetails, { onPanel, data })}
            >
              <Text style={styles.moreText}>{STRINGS.more}</Text>

              <Entypo name="chevron-small-right" size={18} color="black" />
            </TouchableOpacity>
          </View>
        </View>
      </Shadow>
    </View>
  );
};

export default memo(RequestItem);
