import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import DateTimePicker from './DateTimePicker';
import Input, { InputProps } from './Input';

type Props = InputProps & {
  value: Date | null | undefined;
  onValueChange: (value: Date | null) => void;
};

export default function DateInput({
  value,
  onValueChange,
  ...props
}: Props) {
  const [visiblePicker, setVisiblePicker] = useState(false);

  return (
    <Input
      focused={visiblePicker}
      {...props}
      onPress={() => setVisiblePicker(true)}
      inputStyle={{
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
      }}
    >
      <Text style={[styles.text, !value && styles.placeholder]}>
        {value?.toLocaleDateString() ?? 'jj/mm/aaaa'}
      </Text>

      {value && !props.disabled ? (
        <MaterialIcons
          name="close"
          size={18}
          color="#6B7280"
          onPress={() => onValueChange(null)}
        />
      ) : null}

      <MaterialIcons
        name="calendar-today"
        size={18}
        color="#6B7280"
      />

      <DateTimePicker
        value={value ?? new Date()}
        onValueChange={(newValue) => onValueChange(newValue)}
        onRequestClose={() => setVisiblePicker(false)}
        visible={visiblePicker}
      />
    </Input>
  );
}

const styles = StyleSheet.create({
  text: {
    color: '#111827',
    flex: 1,
    fontSize: 15,
  },
  placeholder: {
    color: '#9CA3AF',
  },
});