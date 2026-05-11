import React, { useRef } from 'react';
import {
  View,
  FlatList,
  Dimensions,
  StyleSheet,
  Animated,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Text,
} from 'react-native';

interface CarouselItem {
  id: string;
  imageUrl: any;
}

interface CustomCarouselProps {
  data: CarouselItem[];
  itemWidth?: number;
  spacing?: number;
}

const { width: windowWidth } = Dimensions.get('window');

const CustomCarousel: React.FC<CustomCarouselProps> = ({ data, itemWidth = windowWidth * 0.8, spacing = 10 }) => {
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollX.setValue(event.nativeEvent.contentOffset.x);
  };

  return (
    <View style={styles.carouselContainer}>
      <Text style={styles.title}>Recent Ayuda News</Text>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={itemWidth + spacing}
        decelerationRate="fast"
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing / 2 }}
        renderItem={({ item }) => (
          <View style={[styles.carouselItem, { width: itemWidth, marginHorizontal: spacing / 2 }]}>
            <Image source={item.imageUrl} style={styles.image} resizeMode="cover" />
          </View>
        )}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      />
      <View style={styles.pagination}>
        {data.map((_, index) => {
          const opacity = scrollX.interpolate({
            inputRange: [
              (itemWidth + spacing) * (index - 1),
              (itemWidth + spacing) * index,
              (itemWidth + spacing) * (index + 1),
            ],
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });
          return <Animated.View key={index} style={[styles.dot, { opacity }]} />;
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  carouselContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  carouselItem: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'white',
  },
  image: {
    width: '100%',
    height: 200,
  },
  pagination: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 10,
  },
  dot: {
    height: 8,
    width: 8,
    borderRadius: 4,
    backgroundColor: '#595959',
    margin: 4,
    display: 'none',
  },
  title: {
    fontSize: 18,
    marginBottom: 10,
  },
});

export default CustomCarousel;
