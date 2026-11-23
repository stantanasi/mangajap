import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {};

export default function ChapterScreen({ }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <Text>ChapterScreen</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});