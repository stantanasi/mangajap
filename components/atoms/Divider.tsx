import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  vertical?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Divider({
  vertical = false,
  style,
}: Props) {
  return (
    <View
      style={[
        styles.container,
        vertical ? styles.vertical : styles.horizontal,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ccc',
  },
  horizontal: {
    width: '100%',
    height: 1,
  },
  vertical: {
    width: 1,
    alignSelf: 'stretch',
  },
});