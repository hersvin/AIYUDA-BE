// Hersvin

import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import StyledText from 'react-native-styled-text';
import Checkbox from 'expo-checkbox';
import DateTimePicker from 'react-native-modal-datetime-picker';
import { Ionicons, FontAwesome5, FontAwesome6 } from '@expo/vector-icons';
import { Entypo } from '@expo/vector-icons';
import { Image } from 'expo-image';

import FileAttachedNote from 'src/components/note/FileAttachedNote';
import RequestField from 'src/components/sections/request/RequestField';
import { ARRAY, COLORS, ERRORS, STRINGS, STYLES } from 'src';
import { CheckboxData } from 'src/types/Types';

export const UtilsDisplay = {
  DisplayFieldOnlyInput: (handle: boolean, title: string, value: string | undefined, allowInputCheck: boolean) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        <RequestField title={title} inputValue={value} isInputCheck={allowInputCheck ? handle : undefined} />

        <View style={styles.disabledInput}>
          <Text style={styles.disabledInputText}>{value || STRINGS.none}</Text>
        </View>
      </View>
    );
  },

  DisplayFieldWithIcon: (
    handle: boolean,
    title: string,
    value: string,
    allowInputValue: boolean,
    convertValue: string | undefined,
    placeholder: string,
    onPress: () => void,
    icon: React.ComponentProps<typeof Ionicons>['name'],
  ) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        <RequestField
          title={title}
          inputValue={allowInputValue ? value : undefined}
          isInputCheck={allowInputValue ? handle : undefined}
        />

        <View style={[styles.rowView, styles.border]}>
          <StyledText style={styles.text} textStyles={STYLES.StyledText}>
            {value ? convertValue : placeholder}
          </StyledText>

          <TouchableOpacity onPress={() => onPress()}>
            <Ionicons name={icon} size={24} color={COLORS.lighterGray} />
          </TouchableOpacity>
        </View>
      </View>
    );
  },

  DisplayFieldCheckbox: (
    data: Array<CheckboxData>,
    allowInputValue: boolean,
    handle: boolean,
    checkSelect: number | null,
    value: string | number,
    title: string,
    onHandleCheck: (item: CheckboxData, index: number) => void,
    showFieldTitle?: boolean,
  ) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        {showFieldTitle && (
          <RequestField
            title={title}
            inputValue={allowInputValue ? value : undefined}
            isInputCheck={allowInputValue ? handle : undefined}
          />
        )}

        <View style={styles.checkboxView}>
          {data.map((item: CheckboxData, index: number) => (
            <View style={styles.checkboxItem} key={index + 1}>
              <Checkbox
                key={index + 1}
                style={{ borderRadius: 10 }}
                value={checkSelect === index + 1}
                color={checkSelect === index + 1 ? COLORS.powderBlue : undefined}
                onValueChange={() => onHandleCheck(item, index + 1)}
              />

              <Text style={styles.checkboxText}>{item.name}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  },

  DisplayFieldTextInput: (
    handle: boolean,
    title: string,
    value: string,
    allowInputCheck: boolean,
    onChangeText: (text: string) => void,
    disabled?: boolean,
  ) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        <RequestField title={title} inputValue={value} isInputCheck={allowInputCheck ? handle : undefined} />

        <TextInput
          style={[styles.textInput, disabled === false ? styles.disabledInput : styles.border]}
          onChangeText={(text) => onChangeText(text)}
          value={value}
          placeholder={STRINGS.details}
          multiline
          autoCorrect={false}
          placeholderTextColor={COLORS.lighterGray}
          editable={disabled}
        />
      </View>
    );
  },

  DisplayFieldAttachment: (title: string, value: string, onCameraPress: () => void, onFilePress: () => void) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        <RequestField title={title} />

        <View style={[styles.rowView, styles.border]}>
          {!value ? (
            <Text style={styles.placeholder}>{STRINGS.cameraUpload}</Text>
          ) : (
            <View style={[styles.rowView, { paddingHorizontal: 0 }]}>
              <FontAwesome6 name="file-circle-check" size={20} color={COLORS.green} />
              <Text style={styles.fileSuccess}>{STRINGS.fileAttached}</Text>
            </View>
          )}

          <View style={[styles.rowView, { paddingHorizontal: 0 }]}>
            <TouchableOpacity onPress={() => onCameraPress()}>
              <Ionicons name="camera" size={26} color={COLORS.lighterGray} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => onFilePress()}>
              <FontAwesome5 name="file-upload" size={18} color={COLORS.lighterGray} style={{ marginLeft: 15 }} />
            </TouchableOpacity>
          </View>
        </View>

        <FileAttachedNote />
      </View>
    );
  },

  DisplayButtonField: (
    allowInputCheck: boolean,
    handle: boolean,
    title: string,
    value: unknown,
    valueExact: string | undefined,
    placeholder: string,
    onPress: () => void,
    disabled?: boolean,
  ) => {
    const styles = STYLES.NewRequest;

    return (
      <View style={styles.wrapper}>
        <RequestField
          title={title}
          inputValue={allowInputCheck ? (value as string) : undefined}
          isInputCheck={allowInputCheck ? handle : undefined}
        />

        <TouchableOpacity
          style={[styles.rowView, disabled ? styles.disabledInput : styles.border]}
          onPress={() => onPress()}
          disabled={disabled}
        >
          <StyledText style={styles.selectButtonText} textStyles={STYLES.StyledText}>
            {disabled ? STRINGS.styledDisabled : valueExact || placeholder}
          </StyledText>
        </TouchableOpacity>
      </View>
    );
  },

  DisplayDateTimePicker: (
    visible: boolean,
    mode: React.ComponentProps<typeof DateTimePicker>['mode'],
    onConfirm: (date: string) => void,
    onCancel: () => void,
    date?: React.ComponentProps<typeof DateTimePicker>['date'],
    minimumDate?: React.ComponentProps<typeof DateTimePicker>['minimumDate'],
  ) => {
    return (
      <DateTimePicker
        isVisible={visible}
        mode={mode}
        textColor="black"
        accentColor={COLORS.powderBlue}
        date={date && date}
        minimumDate={minimumDate && minimumDate}
        onConfirm={(date: unknown) => onConfirm(date as string)}
        onCancel={() => onCancel()}
      />
    );
  },

  DisplayDataImage: (
    // ML Request New or Update Record
    attachmentFormat: string,
    attachmentUri: string | undefined,
  ) => {
    const styles = STYLES.ComponentRequestSummary;
    return (
      <View style={styles.attachmentView}>
        {attachmentUri ? (
          ARRAY.imageFormat.includes(attachmentFormat) ? (
            <React.Fragment>
              <Image
                source={{ uri: attachmentUri }}
                style={{ flex: 1, aspectRatio: 1.1, height: null }}
                contentFit="contain"
              />
              <View style={styles.imageAttachView}>
                <Entypo name="image" size={24} />
                <Text style={styles.summaryText}>{STRINGS.imageFileAttached}</Text>
              </View>
            </React.Fragment>
          ) : (
            <View style={styles.fileAttachView}>
              <Entypo name="attachment" size={24} />
              <Text style={styles.fileAttachText}>{STRINGS.fileAttached}</Text>
            </View>
          )
        ) : (
          <Text style={styles.summaryText}>{STRINGS.noFileAttached}</Text>
        )}
      </View>
    );
  },
};
