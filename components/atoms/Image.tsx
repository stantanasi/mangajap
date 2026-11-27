import { useEffect, useMemo, useState } from 'react';
import { ImageProps, Platform, Image as RNImage, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = Omit<ImageProps, 'style'> & {
  autoHeight?: boolean;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
};

export default function Image({
  source,
  autoHeight,
  placeholder,
  style,
  ...props
}: Props) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [containerWidth, setContainerWidth] = useState(0);

  const uri = useMemo(() => {
    if (!source) return '';

    if (Array.isArray(source)) {
      return source[source.length - 1]?.uri ?? '';
    }

    if (typeof source === 'number') {
      if (Platform.OS === 'web') {
        return source.toString();
      } else {
        return RNImage.resolveAssetSource(source).uri;
      }
    }

    return source.uri ?? '';
  }, [source]);

  useEffect(() => {
    setDimensions({ width: 0, height: 0 });
    if (!uri || !autoHeight) return;

    RNImage.getSize(uri, (width, height) => {
      setDimensions({ width, height });
    }, (_) => { });
  }, [uri, autoHeight]);

  return (
    <View
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
      style={[styles.container, style, autoHeight && dimensions.width && dimensions.height ? {
        height: null,
        aspectRatio: dimensions.width / dimensions.height,
      } : undefined]}
    >
      <View style={styles.placeholder}>
        <Text
          style={[styles.placeholderText, {
            fontSize: containerWidth
              ? Math.min(Math.max(Math.round(containerWidth * 0.1), 11), 16)
              : 13,
          }]}
        >
          {placeholder}
        </Text>
      </View>

      {uri ? (
        <RNImage
          {...props}
          source={source}
          style={styles.image}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#dcdcdd',
    overflow: 'hidden',
  },
  placeholder: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  placeholderText: {
    color: '#6B7280',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});