import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = {
  title: string;
  subtitle?: string;
  count?: number;
  onSeeAll?: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function SectionHeader({
  title,
  subtitle,
  count,
  onSeeAll,
  style,
}: Props) {
  return (
    <View style={[styles.container, style]}>
      <View style={{ flex: 1, gap: 2 }}>
        <View
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            gap: 8,
          }}
        >
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>

          {count !== undefined ? (
            <Text style={styles.count}>
              {count}
            </Text>
          ) : null}
        </View>

        {subtitle ? (
          <Text style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {onSeeAll ? (
        <Pressable
          onPress={onSeeAll}
          style={{
            alignItems: 'center',
            flexDirection: 'row',
            gap: 2,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              color: '#d40e0e',
              fontSize: 13,
              fontWeight: '700',
            }}
          >
            Voir tout
          </Text>

          <MaterialIcons
            name="keyboard-arrow-right"
            size={18}
            color="#d40e0e"
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 12,
  },
  count: {
    backgroundColor: 'rgba(212, 14, 14, 0.1)',
    borderRadius: 999,
    color: '#d40e0e',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});