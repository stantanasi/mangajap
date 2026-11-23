import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {};

export default function EpisodeScreen({ }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <Text>EpisodeScreen</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});