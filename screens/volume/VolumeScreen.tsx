import RefreshControl from '@/components/atoms/RefreshControl';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVolume } from './hooks/useVolume';

type Props = {
  mangaId: string;
  volumeId: string;
};

export default function VolumeScreen(props: Props) {
  const { isLoading, volume } = useVolume(props);

  if (!volume) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text>VolumeScreen</Text>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});