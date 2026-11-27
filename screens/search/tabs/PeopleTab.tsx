import PeopleCard from '@/components/molecules/PeopleCard';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { People } from '@/models';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  isLoading: boolean;
  list: People[];
  onLoadMore: () => void;
  hasMore: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function PeopleTab({ isLoading, list, onLoadMore, hasMore, style }: Props) {
  if (isLoading) {
    return (
      <LoadingScreen style={[styles.container, style]} />
    );
  }

  return (
    <View style={[styles.container, style]}>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PeopleCard
            people={item}
            onPress={() => router.navigate({
              pathname: '/people/[peopleId]',
              params: { peopleId: item.id }
            })}
            variant="horizontal"
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListFooterComponent={() => hasMore ? (
          <ActivityIndicator
            animating
            color="#000"
            style={{
              marginTop: 12,
            }}
          />
        ) : null}
        keyboardShouldPersistTaps="always"
        onEndReached={() => onLoadMore()}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{
          padding: 16,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
