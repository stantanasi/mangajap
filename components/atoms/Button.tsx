import { ActivityIndicator, Pressable, PressableProps, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

type Props = Omit<PressableProps, 'style'> & {
  title: string;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Button({
  title,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...props
}: Props) {
  return (
    <Pressable
      disabled={disabled || loading}
      style={[
        styles.container,
        variant === 'primary' ? {
          backgroundColor: '#d40e0e',
        } : undefined,
        variant === 'secondary' ? {
          borderWidth: 1,
          borderColor: '#d40e0e',
        } : undefined,
        (disabled || loading) && styles.disabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#fff' : '#d40e0e'}
        />
      ) : (
        <Text
          style={[styles.text, {
            color: variant === 'primary' ? '#fff' : '#d40e0e'
          }]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 360,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 10,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.5,
  },
});