import RefreshControl from '@/components/atoms/RefreshControl';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChapter } from './hooks/useChapter';

type Props = {
  mangaId: string;
  chapterId: string;
};

export default function ChapterScreen(props: Props) {
  const { isLoading, chapter } = useChapter(props);

  if (!chapter) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text>ChapterScreen</Text>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});