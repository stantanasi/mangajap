import { ComponentProps, useEffect, useState } from 'react';
import TextInput from './TextInput';

type Props = Omit<ComponentProps<typeof TextInput>, 'value' | 'onChangeText'> & {
  value?: number;
  onValueChange?: (value: number) => void;
  decimal?: boolean;
  negative?: boolean;
};

export default function NumberInput({
  value,
  onValueChange,
  decimal = true,
  negative = true,
  ...props
}: Props) {
  const [text, setText] = useState(value?.toString() ?? '');

  useEffect(() => {
    if (+text !== value) {
      setText((value || undefined)?.toString() ?? '');
    }
  }, [value]);

  return (
    <TextInput
      {...props}
      inputMode="numeric"
      value={text}
      onChangeText={(text) => {
        const regex = decimal && negative
          ? /^-?\d*\.?\d*$/
          : decimal && !negative
            ? /^\d*\.?\d*$/
            : !decimal && negative
              ? /^-?\d*$/
              : /^\d*$/;

        if (regex.test(text)) {
          setText(text);

          const value = +text;
          if (!isNaN(value)) {
            onValueChange?.(value);
          }
        }
      }}
    />
  );
}
