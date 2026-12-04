import notify from '@/utils/notify';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { ComponentProps } from 'react';
import { StyleSheet } from 'react-native';
import Image from './Image';
import Input, { InputProps } from './Input';

type Props = InputProps & {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  autoHeight?: ComponentProps<typeof Image>['autoHeight'];
  placeholder?: ComponentProps<typeof Image>['placeholder'];
  onPress?: () => void;
  inputStyle?: ComponentProps<typeof Input>['inputStyle'];
  imageStyle?: ComponentProps<typeof Image>['style'];
};

export default function ImageInput({
  value,
  onValueChange,
  autoHeight = true,
  placeholder = 'Sélectionner une image',
  inputStyle,
  imageStyle,
  ...props
}: Props) {
  return (
    <Input
      onPress={() => {
        launchImageLibraryAsync({
          mediaTypes: 'images',
          allowsEditing: true,
          base64: true,
          quality: 1,
        })
          .then((result) => {
            const asset = result.assets?.[0];
            if (result.canceled || !asset?.base64) return;

            const mimeType = asset.mimeType ?? 'image/jpeg';
            const base64 = `data:${mimeType};base64,${asset.base64}`;

            onValueChange?.(base64);
          })
          .catch((err) => notify.error('image_upload', err));
      }}
      {...props}
      inputStyle={[styles.input, inputStyle]}
    >
      <Image
        source={{ uri: value ?? undefined }}
        autoHeight={autoHeight}
        placeholder={placeholder}
        style={[styles.image, imageStyle]}
      />
    </Input>
  );
}

const styles = StyleSheet.create({
  input: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: 0,
  },
  image: {
    width: '100%',
  },
});