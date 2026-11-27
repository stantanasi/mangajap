import Image from '@/components/atoms/Image';
import { User } from '@/models';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  user: User;
  style?: StyleProp<ViewStyle>;
};

export default function UserCard({
  user,
  style,
  ...props
}: Props) {
  return (
    <Pressable
      {...props}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: user.avatar ?? undefined }}
        placeholder={(user.name?.trim() || user.pseudo)
          .split(' ')
          .map((part) => part[0])
          .join('')
          .toUpperCase()}
        style={styles.avatar}
      />

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={styles.name}
        >
          {user.name?.trim() || user.pseudo}
        </Text>

        <Text
          numberOfLines={1}
          style={styles.pseudo}
        >
          @{user.pseudo}
        </Text>
      </View>

      <MaterialIcons
        name="chevron-right"
        size={20}
        color="#9CA3AF"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderColor: '#F3F4F6',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  avatar: {
    width: 48,
    aspectRatio: 1 / 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    borderWidth: 1.5,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  pseudo: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
});