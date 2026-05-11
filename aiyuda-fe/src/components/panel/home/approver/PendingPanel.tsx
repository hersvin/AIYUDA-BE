// Hersvin

import React, { useEffect, useReducer, useState } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import * as Animatable from 'react-native-animatable';

import Search from 'src/components/use/Search';
import Note from 'src/components/note/Note';
import PendingItem from 'src/components/item/PendingItem';
import { COLORS, STRINGS, DateTimeUtils } from 'src';
import { ValuesPendingPanel } from 'src/constants/Values';
import { PropsPendingPanel, StatePendingPanel, TypeHandle, TypeSchemaPending } from 'src/types/Types';

const PendingPanel: React.FC<PropsPendingPanel> = ({ data, setLoading }) => {
  const [filteredData, setFilteredData] = useState<ArrayLike<TypeSchemaPending>>([]);

  const [state, setState] = useReducer(
    (state: StatePendingPanel, newState: Partial<StatePendingPanel>) => ({ ...state, ...newState }),
    ValuesPendingPanel.State,
  );

  const [handle, setHandle] = useReducer(
    (state: TypeHandle, newState: Partial<TypeHandle>) => ({ ...state, ...newState }),
    ValuesPendingPanel.Handle,
  );

  const renderItem = ({ item, index }: { item: TypeSchemaPending; index: number }) => (
    <Animatable.View
      animation={'fadeIn'}
      duration={300}
      easing={'ease-in-out'}
      style={{ opacity: 1, flex: 1, backgroundColor: COLORS.clearWhite }}
    >
      <MemoizedRequestItem item={item} index={index} />
    </Animatable.View>
  );

  const MemoizedRequestItem = React.memo(({ item, index }: { item: TypeSchemaPending; index: number }) => {
    return <PendingItem key={index} item={item} index={index} lastIndex={data ? data.length - 1 : 0} />;
  });

  useEffect(() => {
    setFilteredData(
      data?.filter((item: { DateFrom: string; DateTo: string }) => {
        const formattedDate = DateTimeUtils.twoDateRangeFormat(item.DateFrom, item.DateTo) || '';

        return formattedDate.toLowerCase().includes(state.filterText.toLowerCase());
      }),
    );
  }, [data, state.filterText]);

  return (
    <React.Fragment>
      <React.Fragment>
        <View style={{ marginHorizontal: 20 }}>
          <Search filterText={state.filterText} setFilterText={setState} />
        </View>

        {!data ? (
          <Note text={STRINGS.nothingFound} icon="magnifying-glass" />
        ) : (
          <FlatList
            ref={(ref) => (handle.scrollViewRef = ref)}
            refreshControl={
              <RefreshControl
                refreshing={handle.refreshing!}
                onRefresh={() => {
                  setLoading({ isLoading: true });
                  setHandle({ refreshing: false });
                }}
              />
            }
            initialNumToRender={5}
            windowSize={5}
            maxToRenderPerBatch={5}
            updateCellsBatchingPeriod={30}
            removeClippedSubviews={true}
            onEndReachedThreshold={0.1}
            data={filteredData}
            renderItem={renderItem}
          />
        )}
      </React.Fragment>
    </React.Fragment>
  );
};

export default PendingPanel;
