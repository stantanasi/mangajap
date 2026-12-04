import { PropsWithChildren } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

export type InputProps = {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

type Props = PropsWithChildren<InputProps & {
  focused?: boolean;
  onPress?: () => void;
  noWrapper?: boolean;
  inputStyle?: StyleProp<ViewStyle>;
}>;

export default function Input({
  label,
  error,
  required,
  disabled,
  focused,
  onPress,
  noWrapper,
  inputStyle,
  style,
  children,
}: Props) {
  return (
    <View style={[styles.container, style]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      {noWrapper ? (
        children
      ) : (
        <Pressable
          disabled={disabled || !onPress}
          onPress={onPress}
          style={[
            styles.input,
            {
              borderColor: focused ? '#111827' : error ? '#d40e0e' : '#E5E7EB',
              opacity: disabled ? 0.6 : 1,
            },
            inputStyle,
          ]}
        >
          {children}
        </Pressable>
      )}

      {error ? (
        <Text style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '600',
  },
  required: {
    color: '#d40e0e',
  },
  input: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'row',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  error: {
    color: '#d40e0e',
    fontSize: 12,
    fontWeight: '500',
  },
});