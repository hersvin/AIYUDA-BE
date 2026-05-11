// Hersvin

import React, { useReducer } from 'react';
import { View, Text, TouchableOpacity, Dimensions, ImageRequireSource } from 'react-native';
import { Image } from 'expo-image';
import * as Animatable from 'react-native-animatable';
import { Shadow } from 'react-native-shadow-2';

import { STYLES, STRINGS, ASSETS, ARRAY } from 'src';
import { Utils } from 'src/utils/Utils';
import { useNavigation } from '@react-navigation/native';
import { PropsMenuButton, StateMenuButton, TypeObjectValues } from 'src/types/Types';
import { useHome } from 'src/contexts/tabs';

const MenuButton: React.FC<PropsMenuButton> = ({ show }) => {
  const styles = STYLES.ComponentMenuButton;

  const navigation = useNavigation();
  const { state } = useHome();

  const badge = (text: number) => {
    return (
      <Animatable.View animation="pulse" easing="ease-out" iterationCount="infinite" style={styles.badge}>
        <Text style={styles.badgeText}>{text}</Text>
      </Animatable.View>
    );
  };

  const onShowImage = (a: ImageRequireSource, b: ImageRequireSource) => {
    return show === 0 ? a : b;
  };
  const onShowTitle = (a: string, b: string) => {
    return show === 0 ? a : b;
  };

  const [currState] = useReducer(
    (state: StateMenuButton, newState: Partial<StateMenuButton>) => ({ ...state, ...newState }),
    {
      imageSize: Math.max(15, Dimensions.get('window').height / 15),
      padding: Dimensions.get('window').height * 0.015,
      firstRow: [
        {
          navigate: () => navigation.navigate(STRINGS.pathTimesheet as never),
          image: ASSETS.iconTimesheet,
          title: STRINGS.menuBtnTitleI,
        },
        {
          navigate: () => navigation.navigate(STRINGS.pathLoanLedger as never),
          image: ASSETS.iconLoanLedger,
          title: STRINGS.menuBtnTitleII,
        },
        {
          navigate: () => navigation.navigate(STRINGS.pathPending as never),
          badge: state.pendingCount != 0 && badge(ARRAY.filed.length + ARRAY.reviewed.length),
          image: ASSETS.iconPending,
          title: STRINGS.menuBtnTitleIII,
        },
      ],
      secondRow: [
        {
          navigate: () => navigation.navigate(STRINGS.pathApprovals as never),
          badge: state.approvalCount != 0 && badge(state.approvalCount),
          image: onShowImage(ASSETS.iconCOSRequest, ASSETS.iconApprovals),
          title: onShowTitle(STRINGS.menuBtnTitleUserI, STRINGS.menuBtnTitleApproverI),
        },
        {
          disabled: true,
          image: onShowImage(ASSETS.iconOBRequest, ASSETS.iconTeams),
          title: onShowTitle(STRINGS.menuBtnTitleUserII, STRINGS.menuBtnTitleApproverII),
        },
        {
          disabled: true,
          image: onShowImage(ASSETS.iconOTRequest, ASSETS.iconContacts),
          title: onShowTitle(STRINGS.menuBtnTitleUserIII, STRINGS.menuBtnTitleApproverIII),
        },
      ],
    },
  );

  const commonProps = {
    placeholderContent: Utils.placeholderLoading(currState),
    style: { width: currState.imageSize, height: currState.imageSize },
  };

  const DisplayButton = ({ item }: { item: TypeObjectValues }) => {
    return (
      <View style={styles.buttonContainer}>
        <Shadow offset={[1, 1.5]} distance={2.5}>
          <TouchableOpacity
            style={[styles.gridButton, { padding: currState.padding, opacity: item.disabled ? 0.6 : 1 }]}
            onPress={item.navigate}
            disabled={item.disabled || false}
          >
            {item.badge && item.badge}
            <Image source={item.image} key={item.title} {...commonProps} />
          </TouchableOpacity>
        </Shadow>

        <Text style={styles.textButton}>{item.title}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.buttonWrapper}>
        {currState.firstRow.map((item: TypeObjectValues, index: number) => (
          <React.Fragment key={index}>{DisplayButton({ item })}</React.Fragment>
        ))}
      </View>

      <View style={styles.buttonWrapper}>
        {currState.secondRow.map((item: TypeObjectValues, index: number) => (
          <React.Fragment key={index}>{DisplayButton({ item })}</React.Fragment>
        ))}
      </View>
    </View>
  );
};

export default MenuButton;
