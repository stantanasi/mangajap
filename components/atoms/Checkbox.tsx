import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

type Props = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Checkbox({
  value,
  onValueChange,
  loading = false,
  style,
}: Props) {
  return (
    <Pressable
      disabled={loading}
      hitSlop={6}
      onPress={() => onValueChange(!value)}
      style={[
        styles.container,
        { backgroundColor: value ? '#d40e0e' : '#E5E7EB' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          animating
          color={value ? '#fff' : '#6B7280'}
          size={18}
        />
      ) : (
        <MaterialIcons
          name="check"
          size={20}
          color={value ? '#fff' : '#6B7280'}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 36,
    height: 36,
    alignItems: 'center',
    borderRadius: 999,
    justifyContent: 'center',
  },
});