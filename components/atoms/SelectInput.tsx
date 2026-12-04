import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import Input, { InputProps } from './Input';
import Modal from './Modal';

type Props<T> = InputProps & {
  items: {
    value: T;
    label: string;
  }[];
  selectedValue: T | undefined;
  onValueChange: (itemValue: T | undefined, itemIndex: number) => void;
};

export default function SelectInput<T extends string | number>({
  items,
  selectedValue,
  onValueChange,
  ...props
}: Props<T>) {
  const [optionsVisible, setOptionsVisible] = useState(false);

  const allItems: { value: T | undefined; label: string; }[] = [
    { value: undefined, label: 'Sélectionner' },
    ...items,
  ];

  const selectedItem = items.find((item) => item.value === selectedValue);

  return (
    <Input
      focused={optionsVisible}
      {...props}
      onPress={() => setOptionsVisible(true)}
      inputStyle={{
        alignItems: 'center',
        flexDirection: 'row',
      }}
    >
      <Text
        numberOfLines={1}
        style={[styles.value, !selectedItem && styles.placeholder]}
      >
        {selectedItem?.label ?? allItems[0].label}
      </Text>

      <MaterialIcons
        name={!optionsVisible ? 'keyboard-arrow-down' : 'keyboard-arrow-up'}
        color="#6B7280"
        size={20}
      />

      <Modal
        onRequestClose={() => setOptionsVisible(false)}
        visible={optionsVisible}
      >
        <FlatList
          data={allItems}
          keyExtractor={(item) => `${item.value}`}
          renderItem={({ item, index }) => {
            const isSelected = item.value === selectedValue;

            return (
              <Pressable
                onPress={() => {
                  onValueChange(item.value, index);
                  setOptionsVisible(false);
                }}
                style={[styles.item, isSelected && {
                  backgroundColor: '#F9FAFB',
                }]}
              >
                <Text
                  style={[
                    styles.itemText,
                    item.value === undefined && styles.placeholder,
                    isSelected && {
                      fontWeight: '600',
                    },
                  ]}
                >
                  {item.label}
                </Text>

                {isSelected && item.value !== undefined ? (
                  <MaterialIcons
                    name="check"
                    size={18}
                    color="#d40e0e"
                  />
                ) : null}
              </Pressable>
            );
          }}
        />
      </Modal>
    </Input>
  );
}

const styles = StyleSheet.create({
  value: {
    color: '#111827',
    flex: 1,
    fontSize: 15,
  },
  placeholder: {
    color: '#9CA3AF',
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  itemText: {
    color: '#111827',
    flex: 1,
    fontSize: 15,
  },
});