import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Checkbox } from 'expo-checkbox';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Input, { InputProps } from './Input';

type Props<T> = InputProps & {
  items: {
    value: T;
    label: string;
  }[];
  selectedValues: T[];
  onValuesChange: (values: T[]) => void;
  maxVisible?: number;
};

export default function MultiSelectInput<T extends string>({
  items,
  selectedValues,
  onValuesChange,
  maxVisible = 10,
  ...props
}: Props<T>) {
  const [expanded, setExpanded] = useState(false);

  const visibleItems = expanded
    ? items
    : selectedValues.length > 0
      ? items.filter((item) => selectedValues.includes(item.value))
      : items.slice(0, maxVisible);

  return (
    <Input
      {...props}
      noWrapper
    >
      <View style={styles.list}>
        {visibleItems.map((item) => {
          const isSelected = selectedValues.includes(item.value);

          return (
            <Pressable
              key={item.value}
              disabled={props.disabled}
              onPress={() => onValuesChange(
                isSelected
                  ? selectedValues.filter((v) => v !== item.value)
                  : [...selectedValues, item.value],
              )}
              style={[styles.item, {
                borderColor: isSelected ? '#111827' : '#E5E7EB',
                opacity: props.disabled ? 0.6 : 1,
              }]}
            >
              <Checkbox
                value={isSelected}
                onValueChange={() => onValuesChange(
                  isSelected
                    ? selectedValues.filter((v) => v !== item.value)
                    : [...selectedValues, item.value],
                )}
                disabled={props.disabled}
                color={isSelected ? '#111827' : '#9CA3AF'}
                style={styles.checkbox}
              />

              <Text
                style={[styles.label, {
                  color: isSelected ? '#111827' : '#374151',
                  fontWeight: isSelected ? '600' : undefined,
                }]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}

        {items.length > (selectedValues.length > 0 ? selectedValues.length : maxVisible) ? (
          <Pressable
            onPress={() => setExpanded((prev) => !prev)}
            style={{
              alignItems: 'center',
              alignSelf: 'flex-start',
              flexDirection: 'row',
              gap: 4,
              paddingVertical: 4,
            }}
          >
            <Text
              style={{
                color: '#6B7280',
                fontSize: 13,
                fontWeight: '600',
              }}
            >
              {expanded ? 'Voir moins' : `Voir plus (${items.length - visibleItems.length})`}
            </Text>

            <MaterialIcons
              name={expanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
              size={18}
              color="#6B7280"
            />
          </Pressable>
        ) : null}
      </View>
    </Input>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
  },
  item: {
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
  },
  label: {
    flex: 1,
    fontSize: 15,
  },
});