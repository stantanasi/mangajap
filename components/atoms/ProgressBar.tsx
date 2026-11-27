import { ColorValue, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  /** Progress from 0 to 100 */
  progress: number;
  /** Fill color of the progress bar (default: #000) */
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

export default function ProgressBar({
  progress,
  color = '#000',
  style,
}: Props) {
  return (
    <View style={[styles.container, style]}>
      <View
        style={[styles.progress, {
          width: `${Math.min(Math.max(progress, 0), 100)}%`,
          backgroundColor: color,
        }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 5,
    backgroundColor: '#bbb',
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
  },
});
