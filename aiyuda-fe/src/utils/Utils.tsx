// Hersvin

import React from 'react';
import { ActivityIndicator, Linking, Alert, Platform } from 'react-native';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { Gesture } from 'react-native-gesture-handler';
import CryptoJS from 'react-native-crypto-js';

import * as ImageManipulator from 'expo-image-manipulator';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Location from 'expo-location';
import { ARRAY, COLORS, DateTimeUtils, ERRORS, STRINGS } from 'src';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import {
  ParamsSelectionList,
  SchemaCalendarEntries,
  TypeSelectionList,
  StateClockInOut,
  ParamsAttachedFile,
  SchemaRequestApplications,
  TypeHandle,
  TypePanel,
  TypeReqAction,
  TypeNavStack,
  TypeNavProp,
} from 'src/types/Types';
import { Camera } from 'expo-camera/legacy';

const [onPanel] = ARRAY.panel as TypePanel[];
const [onReqAction] = ARRAY.reqAction as TypeReqAction[];

export const Utils = {
  statusIcon: (id: number) => {
    const iconConfig: { [key: number]: { name: string; size: number } } = {
      1: { name: 'document-text-sharp', size: 17 }, // Filed
      2: { name: 'checkmark-circle', size: 20 }, // Approved
      3: { name: 'close-circle', size: 19 }, // Cancelled
      4: { name: 'search-circle', size: 22 }, // Reviewed
      11: { name: 'remove-circle', size: 22 }, // Posted
    };

    const icon = iconConfig[id];

    return icon ? (
      <Ionicons
        name={icon.name as React.ComponentProps<typeof Ionicons>['name']}
        size={icon.size}
        color={COLORS.clearWhite}
        style={{ marginRight: 10 }}
      />
    ) : null;
  },

  checkCalendarEntrySource: (val: SchemaCalendarEntries) => {
    let color: string = '',
      title: string = '',
      name: string | undefined = '',
      tag: string = '';

    const timeFrom: string = DateTimeUtils.isoToTimeUnits(val?.dateTimeRange!?.dateFrom);

    const timeSched = `\n${
      !DateTimeUtils.checkIsoNullValue(val?.dateTimeRange!?.dateTo)
        ? timeFrom + ' - ' + DateTimeUtils.isoToTimeUnits(val?.dateTimeRange!?.dateTo)
        : timeFrom
    }`;

    if (val.source.toUpperCase().includes('L-')) {
      (color = COLORS.lightPurple), (title = STRINGS.leave);
    } else if (val.source.includes(STRINGS.holiday)) {
      color = COLORS.red;
      title = val.source.split(' - ')[1];
      tag = STRINGS.holiday.toUpperCase();
    } else {
      switch (val.source) {
        case 'DEFAULT':
        case 'SA':
          color = COLORS.orange;
          name = val.source === 'SA' ? STRINGS.schedAssignment : STRINGS.defaultSched;
          title = val.source === 'SA' ? STRINGS.schedAssignment + timeSched : STRINGS.defaultSched + timeSched;
          break;

        case 'COS':
          color = COLORS.lightOrange;
          name = STRINGS.changeOfSchedule;
          title = STRINGS.changeOfSchedule;
          break;

        case 'OT':
          color = COLORS.lightBlue;
          name = STRINGS.overtime;
          title = STRINGS.overtime + timeSched;
          break;

        case 'ML':
          color = COLORS.green;
          name = STRINGS.missedLog;
          title = STRINGS.missedLog + timeSched;
          break;

        case 'OB':
          color = COLORS.blue;
          name = STRINGS.officialBusiness;
          title = STRINGS.officialBusiness + timeSched;
          break;

        default:
          color = COLORS.darkGray;
          name = undefined;
          title = 'Event';
      }
    }

    return { color, title, name, tag };
  },

  panelPageHeaderTitle: (panel: number, reqAction: number) => {
    let pageTitle: string | undefined = '';

    const pageHeaderTitle = (title: string) => {
      return (pageTitle = reqAction === 1 ? `${title}` : `${title} ${reqAction !== 2 ? `Cancel` : `Update`}`);
    };

    switch (panel) {
      case 0:
        pageHeaderTitle(STRINGS.pageTitleCOSRequest);
        break;

      case 1:
        pageHeaderTitle(STRINGS.pageTitleOBRequest);
        break;

      case 2:
        pageHeaderTitle(STRINGS.pageTitleOTRequest);
        break;

      case 3:
        pageHeaderTitle(STRINGS.pageTitleOFFRequest);
        break;

      case 4:
        pageHeaderTitle(STRINGS.pageTitleLVRequest);
        break;

      case 5:
        pageHeaderTitle(STRINGS.pageTitleMLRequest);
        break;

      default:
        break;
    }

    return pageTitle;
  },

  checkCalendarSource: (val: string) => {
    let color: string = '';
    let tag: string = '';

    if (val.toUpperCase().includes('L-')) {
      (color = COLORS.lightPurple), (tag = STRINGS.leave);
    } else if (val.includes(STRINGS.holiday)) {
      color = COLORS.red;
      tag = STRINGS.holiday;
    } else {
      switch (val) {
        case 'DEFAULT':
        case 'COS':
        case 'SA':
        case 'OT':
        case 'ML':
          color = COLORS.green;
          tag = STRINGS.workDay;
          break;

        case 'RD':
          color = COLORS.lightPurple;
          tag = STRINGS.restDay;
          break;

        default:
          color = COLORS.darkGray;
          tag = STRINGS.event;
      }
    }

    return { color, tag };
  },

  capitalize: (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  redirectSelection: (setHandle: React.Dispatch<Partial<TypeHandle>>) => {
    return Gesture.Tap()
      .runOnJS(true)
      .numberOfTaps(5)
      .onStart(async () => {
        setHandle({
          isToast: {
            show: true,
            set: 2,
            message: (await Utils.extractValue(STRINGS.geoPattern, STRINGS.HRDotNet)) as unknown as string,
          },
        });
      });
  },

  requestFieldError: () => {
    return <FontAwesome name="asterisk" size={13} color={COLORS.red} style={{ marginTop: 2 }} />;
  },

  objectHaveValues: (val: { [key: string]: unknown }) => {
    return Object.values(val).every((value) => value !== '' || value !== undefined || value !== null);
  },

  checkExistFileAttach: (attach: string, exec?: string) => {
    return !attach ? '' : exec;
  },

  extractFileFormat: async (val: string) => {
    return val.substring(val.lastIndexOf('.') + 1).toLowerCase();
  },

  extractFileAttach: async (params: ParamsAttachedFile, parsed: Array<{ path: string }>) => {
    return `${process.env.EXPO_PUBLIC_REQUEST}/Uploads/${params?.filing?.documentNo.replace(/[^A-Za-z]/g, '')}/${parsed[0].path}?${DateTimeUtils.day()}`;
  },

  fileAttach: async (setState: React.Dispatch<Partial<{ attachment: { uri: string; format: string } }>>) => {
    const result = await DocumentPicker.getDocumentAsync();

    if (!result.canceled) {
      const fileInfo = result?.assets[0];
      const uri = fileInfo?.uri;

      const fileExtension = await Utils.extractFileFormat(uri);
      const fileSizeInMB = fileInfo?.size ? fileInfo.size / (1024 * 1024) : 0;

      const onHandleFilename = async (uri: string) => {
        const convertedUri = `${FileSystem.documentDirectory}${fileInfo?.name}`;
        await FileSystem.copyAsync({ from: uri, to: convertedUri });
        return convertedUri;
      };

      if (fileSizeInMB <= 25 && ARRAY.fileFormats.includes(fileExtension)) {
        const convertedUri = `${FileSystem.documentDirectory}${fileInfo?.name}`;
        await FileSystem.copyAsync({ from: uri, to: convertedUri });

        if (ARRAY.imageFormat.includes(fileExtension)) {
          const resizedImage = await ImageManipulator.manipulateAsync(uri, [], { compress: 0.2 });
          setState({
            attachment: { uri: await onHandleFilename(resizedImage.uri), format: fileExtension },
          });
        } else {
          setState({ attachment: { uri: await onHandleFilename(uri), format: fileExtension } });
        }
      } else {
        fileSizeInMB > 25 ? alert(ERRORS.fileSizeError) : alert(ERRORS.fileFormatError);
      }
    }
  },

  cameraPermission: async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Utils.alertSingle(ERRORS.permissionTitle, ERRORS.permissionCamera, () => Linking.openSettings());
    } else {
      return true;
    }
  },

  amountFormat: (amount: number) => {
    return amount
      ? amount.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : 0;
  },

  placeholderLoading: (state?: { imageSize: number }) => {
    return (
      <ActivityIndicator
        size={'small'}
        color={COLORS.darkGray}
        style={{ height: state!.imageSize, width: state!.imageSize }}
      />
    );
  },

  calculationDistance: (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const deg2rad = (deg: number) => deg * (Math.PI / 180);
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c * 1000;

    return distance;
  },

  extractValue: async (value: string, select: string) => {
    return CryptoJS.AES.decrypt(value, select).toString(CryptoJS.enc.Utf8);
  },

  locationPermissionEnabled: async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        ERRORS.permissionTitle,
        ERRORS.permissionLocation,
        [{ text: 'OK', onPress: () => Linking.openSettings() }],
        { cancelable: false },
      );
    }
  },

  geolocation: async (setState: React.Dispatch<React.SetStateAction<StateClockInOut>>) => {
    Location.hasServicesEnabledAsync()
      .then(async (isLocationEnabled) => {
        if (!isLocationEnabled) {
          return Location.enableNetworkProviderAsync();
        } else {
          return Location.getCurrentPositionAsync({});
        }
      })
      .then((result) => {
        const { coords }: { coords: { latitude: number; longitude: number } } = result as Location.LocationObject;
        return Location.reverseGeocodeAsync({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      })
      .then((geocodeLocation) => {
        if (geocodeLocation) {
          const loc = geocodeLocation[0];
          setState((prevState) => ({
            ...prevState,
            location:
              loc &&
              `${loc?.name || ''} ${loc?.street || ''} 
                            ${loc?.city ? loc?.city + ', ' : ''} ${loc?.country || ''}`,
          }));
        }
      })
      .catch((error) => {
        alert(error);
      });
  },

  getLocationClocked: async (state: StateClockInOut, setState: React.Dispatch<Partial<StateClockInOut>>) => {
    try {
      await Utils.locationPermissionEnabled();

      const userLocation = await Location.getCurrentPositionAsync({});
      const geocodeLocation = await Location.reverseGeocodeAsync({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
      });

      const checkNull = (value: string | null) => (value != null ? value : '');
      const currAddress = geocodeLocation[0];

      setState({
        clockedData: {
          ...state.clockedData,
          address: currAddress
            ? `${checkNull(currAddress?.name)} ${checkNull(currAddress?.street)} ` +
              `${checkNull(currAddress?.city)} ${checkNull(currAddress?.country)}`
            : STRINGS.noAddressLocation,
        },
      });

      const locationWatcher = await Location.watchPositionAsync({ distanceInterval: 5 }, (newLocation) => {
        setState({
          location: newLocation.coords,
          region: {
            ...state.region,
            latitude: newLocation.coords.latitude,
            longitude: newLocation.coords.longitude,
          },
        });

        const insideGeofences = state.geofences.map(
          (geofence: { latitude: number; longitude: number; radius: number }) => {
            const distance = Utils.calculationDistance(
              newLocation.coords.latitude,
              newLocation.coords.longitude,
              geofence.latitude,
              geofence.longitude,
            );

            return distance <= geofence.radius;
          },
        );

        setState({ isInside: insideGeofences });
      });

      return () => locationWatcher.remove();
    } catch (error) {
      Utils.getLocationClocked(state, setState);
    }
  },

  setSelectionList: (params: ParamsSelectionList) => {
    let select: unknown = [];
    let stateLocationID = params.stateLocationID;

    switch (params?.action) {
      case STRINGS.selectionListOBRequestI:
        select = ARRAY.locationList;
        break;

      case STRINGS.selectionListOBRequestII:
        select = ARRAY.branchList.filter((item) =>
          stateLocationID === undefined
            ? item.IDLocation === params.currParams.location?.ID || []
            : item.IDLocation === stateLocationID,
        );
        break;

      case STRINGS.selectionListCOSRequest:
        select = ARRAY.requestSchedule;
        break;

      case STRINGS.selectionListLVRequest:
        select = ARRAY.leaveTypes;
        break;

      default:
        [];
        break;
    }

    return select;
  },

  setSelectionNavigate: (
    params: { action: string; currParams: unknown },
    navigation: NavigationProp<ParamListBase>,
    item: TypeSelectionList,
  ) => {
    let navigate: unknown = [];

    const onHandleNavigate = (path: string, title: string) => {
      navigation.navigate(path, {
        ...params?.currParams!,
        [title]: { ID: item.ID, name: item.name, code: item.code },
      });
    };

    switch (params?.action) {
      case STRINGS.selectionListCOSRequest:
        onHandleNavigate(STRINGS.pathCOSRequest, 'requested');
        break;

      case STRINGS.selectionListOBRequestI:
        onHandleNavigate(STRINGS.pathOBRequest, 'location');
        break;

      case STRINGS.selectionListOBRequestII:
        onHandleNavigate(STRINGS.pathOBRequest, 'branch');
        break;

      case STRINGS.selectionListLVRequest:
        onHandleNavigate(STRINGS.pathLVRequest, 'leaveType');
        break;

      default:
        undefined;
        break;
    }

    return navigate;
  },

  setRequestDetailsType: (panel: number) => {
    let type: string = '';

    switch (panel) {
      case onPanel.COS:
        type = STRINGS.changeOfSchedule;
        break;
      case onPanel.OB:
        type = STRINGS.officialBusiness;
        break;
      case onPanel.OT:
        type = STRINGS.overtime;
        break;
      case onPanel.OFF:
        type = STRINGS.offset;
        break;
      case onPanel.LV:
        type = STRINGS.leave;
        break;
      case onPanel.ML:
        type = STRINGS.missedLog;
        break;
      default:
        type = '';
    }

    return type;
  },

  setItemRequestFilter: (value: number, set: React.Dispatch<React.SetStateAction<unknown[]>>) => {
    switch (value) {
      case onPanel.COS:
        set(ARRAY.COSFilter);
        break;

      case onPanel.OB:
        set(ARRAY.OBFilter);
        break;

      case onPanel.OT:
        set(ARRAY.OTFilter);
        break;

      case onPanel.OFF:
        set(ARRAY.OFFFilter);
        break;

      case onPanel.LV:
        set(ARRAY.LVFilter);
        break;

      case onPanel.ML:
        set(ARRAY.MLFilter);
        break;

      default:
        break;
    }
  },

  panelNavigateCamera: (
    panel: number | unknown,
    navigation: NavigationProp<ParamListBase>,
    params: { onPanel?: number },
    uri: string,
    ext: string,
  ) => {
    const navigateToScreen = (screen: string) => {
      navigation.navigate(screen, { ...params, image: { uri: uri, format: ext } });
    };

    switch (panel) {
      case onPanel.COS:
        navigateToScreen(STRINGS.pathCOSRequest);
        break;

      case onPanel.OB:
        navigateToScreen(STRINGS.pathOBRequest);
        break;

      case onPanel.OT:
        navigateToScreen(STRINGS.pathOTRequest);
        break;

      case onPanel.OFF:
        navigateToScreen(STRINGS.pathOFFRequest);
        break;

      case onPanel.LV:
        navigateToScreen(STRINGS.pathLVRequest);
        break;

      case onPanel.ML:
        navigateToScreen(STRINGS.pathMLRequest);
        break;

      default:
        break;
    }
  },

  panelNavigateRequest: (
    panel: number,
    reqAction: number,
    navigation: NavigationProp<ParamListBase>,
    data?: SchemaRequestApplications,
  ) => {
    const params = reqAction === onReqAction.New ? undefined : data;
    const navigatePath = (path: string) => {
      navigation.navigate(path, { onReqAction: reqAction, data: params });
    };

    switch (panel) {
      case onPanel.COS:
        navigatePath(STRINGS.pathCOSRequest);
        break;

      case onPanel.OB:
        navigatePath(STRINGS.pathOBRequest);
        break;

      case onPanel.OT:
        navigatePath(STRINGS.pathOTRequest);
        break;

      case onPanel.OFF:
        navigatePath(STRINGS.pathOFFRequest);
        break;

      case onPanel.LV:
        navigatePath(STRINGS.pathLVRequest);
        break;

      case onPanel.ML:
        navigatePath(STRINGS.pathMLRequest);
        break;

      default:
        break;
    }
  },

  alertSingle: (title: string, message: string, action: () => void) => {
    Alert.alert(title, message, [{ text: 'OK', onPress: async () => await action() }], { cancelable: false });
  },

  checkHaveValueRequest: async (
    panel: number,
    reqAction: number,
    state: unknown,
    params: unknown,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
    navigation: NavigationProp<ParamListBase>,
  ) => {
    const isEmptyValue = (value: unknown): boolean => {
      return (
        !value ||
        value === null ||
        value === '' ||
        (typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(isEmptyValue))
      );
    };

    const checkEmpty = async (obj: { [key: string]: unknown }) => {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          if (
            ['attachment'].includes(key) ||
            ['branch'].includes(key) ||
            ['restDay'].includes(key) ||
            ['documentNo'].includes(key)
          ) {
            continue;
          }
          if (isEmptyValue(value)) {
            return false;
          }
        }
      }
      return true;
    };

    if (!(await checkEmpty(state as { [key: string]: unknown }))) {
      setHandle({ isInputCheck: true });
      alert(ERRORS.fillForm);
      return;
    } else {
      navigation.navigate(STRINGS.pathRequestSummary, {
        onPanel: panel,
        onReqAction: reqAction,
        data: params,
        props: state,
      });
    }
  },

  platformCheck: () => {
    return Platform.OS === 'ios' ? true : false; // True for IOS, False for Android
  },

  itemApprovalsContent: (data: SchemaRequestApplications, panel: number) => {
    let content: Array<string> = [];

    switch (panel) {
      case 0:
        content = [STRINGS.cllnReqSched, data?.filing?.requested?.name!];
        break;

      case 1:
        content = [STRINGS.cllnLocation, data?.filing?.location?.name!];
        break;

      case 2:
        content = [
          STRINGS.cllnOvertimeHours,
          DateTimeUtils.twoIsoTimeRangeFormat(data?.filing?.requested?.dateFrom!, data?.filing?.requested?.dateTo!),
        ];
        break;

      case 3:
        content = [
          STRINGS.cllnOffsetHours,
          DateTimeUtils.twoIsoTimeRangeFormat(data?.filing?.requested?.dateFrom!, data?.filing?.requested?.dateTo!),
        ];
        break;

      case 4:
        content = [STRINGS.cllnType, data?.filing?.leaveParameter?.name!];
        break;

      case 5:
        content = [STRINGS.cllnLogType, data?.filing?.logType?.name!];
        break;

      default:
        content = ['', ''];
        break;
    }

    return content;
  },

  resetNavigation: async (nav: TypeNavStack['navigation'], name: string, screen: string) =>
    nav.reset({ index: 0, routes: [{ name: name, params: { screen: screen } }] }),
};
