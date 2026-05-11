// Hersvin

import React, { useState, useReducer, useEffect } from 'react';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { View, Text, Modal, TextInput, TouchableOpacity } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

import { PropsRequestSearch, StateApplicationsSearch } from 'src/types/Types';
import { ValuesRequestSearch } from 'src/constants/Values';
import { UtilsDisplay } from 'src/utils/UtilsDisplay';
import { COLORS, STRINGS, STYLES, DateTimeUtils, ERRORS, ARRAY } from 'src';
import { Utils } from 'src/utils/Utils';

const RequestFilter: React.FC<PropsRequestSearch> = ({ state, handle }) => {
  const styles = STYLES.ComponentRequestSearch;

  const [value, setValue] = useState<string>('');
  const [items, setItems] = useState<Array<unknown>>([]);
  const [open, setOpen] = useState<boolean>(false);

  const [componentState, setComponentState] = useReducer(
    (state: StateApplicationsSearch, newState: Partial<StateApplicationsSearch>) => ({ ...state, ...newState }),
    ValuesRequestSearch.State,
  );

  const actionState = () => {
    setComponentState({
      isVisibleFilter: false,
      searchDates: {},
      timePicker: false,
      fromPicker: false,
      toPicker: false,
    });

    handle[1]({ isVisibleFilter: false, isLoading: false });
    setValue('');
    setOpen(false);
  };

  const onHandleSearchSubmit = () => {
    handle[1]({ isLoading: true });

    const exit = () => {
      alert(ERRORS.blankSearchFields);
      return;
    };

    value.includes('Date')
      ? !componentState.searchDates?.from || !componentState.searchDates?.to
        ? exit()
        : state[1]({
            urlQuery:
              `&DateField=${value}&DateFrom=${componentState.searchDates?.from}` +
              `&DateTo=${componentState.searchDates?.to}&sortBy=-DocumentNo`,
          })
      : !value || !componentState.search
        ? exit()
        : state[1]({ urlQuery: `&${value}=${componentState.search}&sortBy=-DocumentNo` });

    actionState();
  };

  const DisplayView = (
    title: string,
    value: string | number,
    convert: string | number,
    placeholder: string,
    icon: React.ComponentProps<typeof Ionicons>['name'],
    press: () => void,
  ) => (
    <View style={styles.dateWrapper}>
      <Text style={styles.titleText}>{title}</Text>

      <View style={styles.dateView}>
        <Text style={styles.text}>{value ? convert : <Text style={styles.placeholder}>{placeholder}</Text>}</Text>

        <TouchableOpacity onPress={press}>
          <Ionicons name={icon} size={20} color={COLORS.darkGray} />
        </TouchableOpacity>
      </View>
    </View>
  );

  useEffect(() => {
    setItems([]);
    Utils.setItemRequestFilter(state[0]?.selectedButton, setItems);
    setComponentState({ isVisibleFilter: handle[0].isVisibleFilter });
  }, [handle]);

  return (
    <Modal
      transparent={true}
      visible={componentState.isVisibleFilter}
      onRequestClose={() => actionState()}
      hardwareAccelerated={true}
      animationType="fade"
    >
      <View style={styles.modalView}>
        <View style={styles.modalWrapper}>
          <FontAwesome
            name="close"
            size={20}
            color={COLORS.lighterGray}
            onPress={() => actionState()}
            style={styles.closeButton}
          />

          <DropDownPicker
            open={open}
            value={value}
            onChangeValue={() => {
              setComponentState({ search: '', searchDates: {} });
            }}
            items={items as React.ComponentProps<typeof DropDownPicker>['items']}
            setOpen={setOpen}
            setValue={setValue}
            setItems={setItems}
            modalAnimationType="fade"
            maxHeight={200}
            style={styles.dropdown}
            textStyle={{ fontFamily: 'Inter_400Regular' }}
            placeholderStyle={{ color: COLORS.lighterGray }}
            placeholder={STRINGS.placeholderFilter}
          />

          {value &&
            (value.includes('Date') ? (
              <React.Fragment>
                {DisplayView(
                  STRINGS.from,
                  componentState.searchDates?.from!,
                  DateTimeUtils.dateDefaultToWord(componentState.searchDates?.from!),
                  STRINGS.placeholderDate,
                  'calendar',
                  () => setComponentState({ fromPicker: true }),
                )}

                {DisplayView(
                  STRINGS.to,
                  componentState.searchDates?.to!,
                  DateTimeUtils.dateDefaultToWord(componentState.searchDates?.to!),
                  STRINGS.placeholderDate,
                  'calendar',
                  () => setComponentState({ toPicker: true }),
                )}
              </React.Fragment>
            ) : value.includes('Time') ? (
              DisplayView(
                STRINGS.time,
                componentState.search,
                DateTimeUtils.timeSecondsToUnits(componentState.search),
                STRINGS.placeholderTime,
                'time',
                () => setComponentState({ timePicker: true }),
              )
            ) : (
              <View style={styles.row}>
                <FontAwesome name="search" size={20} color={COLORS.orange} />

                <TextInput
                  value={componentState.search}
                  autoCorrect={false}
                  cursorColor={COLORS.lighterGray}
                  onChangeText={(text) => setComponentState({ search: text })}
                  placeholder={STRINGS.placeholderSearch}
                  placeholderTextColor={COLORS.lighterGray}
                  style={styles.search}
                />
              </View>
            ))}

          {UtilsDisplay.DisplayDateTimePicker(
            componentState.timePicker,
            'time',
            (time: string) => {
              setComponentState({
                timePicker: false,
                search: DateTimeUtils.timeSecondsSetZeroSeconds(time),
              });
            },
            () => setComponentState({ timePicker: false }),
          )}

          {UtilsDisplay.DisplayDateTimePicker(
            componentState.fromPicker,
            'date',
            (date: string) => {
              setComponentState({
                fromPicker: false,
                searchDates: {
                  to: '',
                  from: DateTimeUtils.isoToDateDefault(date),
                },
              });
            },
            () => setComponentState({ fromPicker: false }),
          )}

          {UtilsDisplay.DisplayDateTimePicker(
            componentState.toPicker,
            'date',
            (date: string) => {
              setComponentState({
                toPicker: false,
                searchDates: {
                  ...componentState.searchDates,
                  to: DateTimeUtils.isoToDateDefault(date),
                },
              });
            },
            () => setComponentState({ toPicker: false }),
            DateTimeUtils.dayToDate(),
            componentState.searchDates?.from!
              ? DateTimeUtils.dateDefaultToDate(componentState.searchDates?.from!)
              : undefined,
          )}

          <TouchableOpacity onPress={onHandleSearchSubmit} style={styles.button}>
            <Text style={styles.buttonText}>{STRINGS.filter}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default RequestFilter;
