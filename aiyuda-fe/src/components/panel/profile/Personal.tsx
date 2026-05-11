// Hersvin

import React, { useReducer, useEffect } from 'react';
import { View, Text, FlatList } from 'react-native';
import { Image } from 'expo-image';
import * as Animatable from 'react-native-animatable';
import { Skeleton } from 'moti/skeleton';

import LoaderPage from '../../loader/LoaderPage';
import { STYLES, STRINGS, ASSETS } from 'src';
import { useFetch } from 'src/hooks/useFetch';
import { ValuesPersonal, ValuesSchemaPersonal } from 'src/constants/Values';
import { StatePersonal, TypeHandle, TypeNavStack } from 'src/types/Types';

const Personal: React.FC<TypeNavStack> = ({ navigation }) => {
  const styles = STYLES.ComponentPersonal;

  const [state, setState] = useReducer(
    (state: StatePersonal, newState: Partial<StatePersonal>) => ({ ...state, ...newState }),
    ValuesPersonal.State,
  );

  const [handle, setHandle] = useReducer(
    (state: TypeHandle, newState: Partial<TypeHandle>) => ({ ...state, ...newState }),
    ValuesPersonal.Handle,
  );

  useEffect(() => {
    if (handle.isLoading) {
      setState({ data: ValuesSchemaPersonal, details: [] });

      const timeoutId = setTimeout(async () => {
        try {
          setHandle({ isLoading: true });
          await useFetch.Personal(setState);
        } catch (error) {
          console.error(error);
        } finally {
          setHandle({ isLoading: false, refreshing: false });
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [handle.isLoading]);

  return (
    <View style={{ flex: 1 }}>
      {handle.isLoading ? (
        <LoaderPage />
      ) : (
        <Animatable.View animation={'fadeIn'} duration={900} style={styles.container}>
          <View style={styles.topView}>
            <View style={styles.imageView}>
              <View style={styles.wrapper}>
                <Skeleton show={handle.isLoading} width={180} height={180} colorMode="light" radius="round">
                  <Image
                    source={ASSETS.user}
                    cachePolicy={'disk'}
                    contentFit="cover"
                    style={styles.image}
                    // placeholder={STRINGS.blurhash}
                    transition={300}
                  />
                </Skeleton>
              </View>
            </View>

            <Text style={styles.nameText}>{state.data?.FullName}</Text>
            <Text style={styles.subText}>{state.data?.Name_Department}</Text>
            <Text style={styles.subText}>{state.data?.Code || STRINGS.none}</Text>
          </View>

          <View style={styles.bodyView} />

          <FlatList
            data={state.details}
            persistentScrollbar={true}
            style={styles.infoView}
            contentContainerStyle={{ flexGrow: 0 }}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View>
                <Text style={styles.titleText}>{item.title}</Text>
                <Text style={styles.contentText}>{item.value}</Text>
              </View>
            )}
          />
        </Animatable.View>
      )}
    </View>
  );
};

export default Personal;
