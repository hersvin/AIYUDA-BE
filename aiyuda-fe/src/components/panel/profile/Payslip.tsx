// Hersvin

import React, { useReducer, useEffect } from 'react';
import { Text, FlatList, RefreshControl } from 'react-native';
import * as Animatable from 'react-native-animatable';

import Search from 'src/components/use/Search';
import LoaderPage from '../../loader/LoaderPage';
import Note from 'src/components/note/Note';
import PayHistoryItem from 'src/components/item/PayHistoryItem';
import RecentPayItem from 'src/components/item/RecentPayItem';
import { STYLES, STRINGS } from 'src';
import { ValuesPayslip, ValuesSchemaPayslip } from 'src/constants/Values';
import { useFetch } from 'src/hooks/useFetch';
import { StatePayslip, TypeHandle, TypeNavStack } from 'src/types/Types';

const Payslip: React.FC<TypeNavStack> = ({ navigation }) => {
  const styles = STYLES.ComponentPayslip;

  const [state, setState] = useReducer(
    (state: StatePayslip, newState: Partial<StatePayslip>) => ({ ...state, ...newState }),
    ValuesPayslip.State,
  );

  const [handle, setHandle] = useReducer(
    (state: TypeHandle, newState: Partial<TypeHandle>) => ({ ...state, ...newState }),
    ValuesPayslip.Handle,
  );

  const onHandleMore = () => {
    navigation.navigate(STRINGS.pathPayslipDetails);
  };

  useEffect(() => {
    if (handle.isLoading) {
      setState({ data: ValuesSchemaPayslip });

      const timeoutId = setTimeout(async () => {
        try {
          setHandle({ isLoading: true });
          await useFetch.Payslip(setState);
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
    <React.Fragment>
      {handle.isLoading ? (
        <LoaderPage />
      ) : (
        <Animatable.View animation={'fadeIn'} style={styles.animatedView} duration={900}>
          <Search filterText={state.filterText} setFilterText={setState} />

          <RecentPayItem data={state.data.recentPay[0]} onHandleMore={onHandleMore} />

          <Text style={styles.payHistoryTitle}>{STRINGS.payslipTitleFirst}</Text>

          {state.filteredData.length <= 0 ? (
            <Note text={STRINGS.nothingFound} icon="emoji-sad" />
          ) : (
            <FlatList
              data={state.filteredData}
              renderToHardwareTextureAndroid
              refreshControl={
                <RefreshControl refreshing={handle.refreshing!} onRefresh={() => setHandle({ refreshing: true })} />
              }
              renderItem={({ item, index }) => {
                // const withinFirst = isFirstHalf && !Utils.withinFirst(item.DatePayoutSchedule)

                return <PayHistoryItem data={item} onHandleMore={onHandleMore} />;
              }}
            />
          )}
        </Animatable.View>
      )}
    </React.Fragment>
  );
};

export default Payslip;
