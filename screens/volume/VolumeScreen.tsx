import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {};

export default function VolumeScreen({ }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <Text>VolumeScreen</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});