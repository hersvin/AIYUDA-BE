import { View, Text } from 'react-native';
import React from 'react';
import { STRINGS, STYLES } from 'src/index';
import PageHeader from 'src/components/header/PageHeader';
import { ScrollView } from 'react-native-gesture-handler';
import { Shadow } from 'react-native-shadow-2';

export default function AboutUs() {
  const styles = STYLES.AboutUs;

  return (
    <View style={styles.main}>
      <PageHeader name={STRINGS.pageTitleAboutUs} />

      <ScrollView>
        <View style={styles.container}>
          <Shadow distance={3} style={styles.shadowView}>
            <Text style={styles.titleText}>{STRINGS.HRDotNet}</Text>

            <View>
              <Text style={styles.verticalSemiBoldText}>{STRINGS.aboutUsTitleI}</Text>
              <Text style={styles.regularText}>{STRINGS.aboutTheCompany}</Text>
            </View>

            <View>
              <Text style={styles.verticalSemiBoldText}>{STRINGS.aboutUsTitleII}</Text>
              <Text style={styles.regularText}>{STRINGS.aboutTheCompany}</Text>
            </View>

            <View>
              <Text style={styles.verticalSemiBoldText}>{STRINGS.aboutUsTitleIII}</Text>
              <Text style={styles.regularText}>{STRINGS.aboutTheCompany}</Text>
            </View>

            <View>
              <Text style={styles.verticalSemiBoldText}>{STRINGS.aboutUsTitleIV}</Text>

              <Text style={styles.boldText}>{STRINGS.designedBy}</Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>

              <Text style={[styles.boldText, { marginTop: 20 }]}>{STRINGS.developedBy}</Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>
              <Text style={[styles.regularText, styles.indentText]}></Text>
            </View>
          </Shadow>
        </View>
      </ScrollView>
    </View>
  );
}
