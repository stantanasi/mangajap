import RefreshControl from '@/components/atoms/RefreshControl';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSeason } from './hooks/useSeason';

type Props = {
  animeId: string;
  seasonId: string;
};

export default function SeasonScreen(props: Props) {
  const { isLoading, season } = useSeason(props);

  if (!season) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text>SeasonScreen</Text>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});