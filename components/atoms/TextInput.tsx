import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useState } from 'react';
import { StyleSheet, TextInputProps, TextInput as TextInputRN } from 'react-native';
import Input, { InputProps } from './Input';

type Props = InputProps & TextInputProps;

export default function TextInput({
  label,
  error,
  required,
  disabled,
  style,
  ...props
}: Props) {
  const [height, setHeight] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(true);

  const isPassword = props.textContentType === 'password' || props.textContentType === 'newPassword';

  return (
    <Input
      label={label}
      required={required}
      disabled={disabled || props.editable === false}
      error={error}
      helper={props.maxLength !== undefined ? `${props.value?.length ?? 0}/${props.maxLength}` : undefined}
      focused={isFocused}
      style={[styles.container, style]}
    >
      <TextInputRN
        placeholderTextColor="#9CA3AF"
        {...props}
        secureTextEntry={isPassword && hidePassword}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        onContentSizeChange={(event) => setHeight(event.nativeEvent.contentSize.height)}
        style={[styles.input, props.multiline && {
          minHeight: Math.max(88, height),
        }]}
      />

      {isPassword ? (
        <MaterialIcons
          name={hidePassword ? 'visibility' : 'visibility-off'}
          size={20}
          color="#6B7280"
          onPress={() => setHidePassword((prev) => !prev)}
          style={{
            marginLeft: 8,
          }}
        />
      ) : null}
    </Input>
  );
}

const styles = StyleSheet.create({
  container: {},
  input: {
    color: '#111827',
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
  },
});