import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import RefreshControl from '../../components/atoms/RefreshControl';
import LoadingScreen from '../../components/organisms/LoadingScreen';
import { useEpisode } from './hooks/useEpisode';

type Props = {
  animeId: string;
  episodeId: string;
};

export default function EpisodeScreen(props: Props) {
  const { isLoading, episode } = useEpisode(props);

  if (!episode) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text>EpisodeScreen</Text>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});