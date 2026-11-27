import Image from '@/components/atoms/Image';
import { People, Staff } from '@/models';
import { StaffRole } from '@/models/staff.model';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  people: People;
  staff?: Staff;
  variant?: 'default' | 'horizontal';
  editable?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function PeopleCard({
  people,
  staff,
  variant = 'default',
  editable = false,
  style,
  ...props
}: Props) {
  const role = staff ? StaffRole[staff.role] : null;

  return (
    <Pressable
      {...props}
      style={[styles.base.container, styles[variant].container, style]}
    >
      <View>
        <Image
          source={{ uri: people.portrait ?? undefined }}
          placeholder={people.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .toUpperCase()}
          style={[styles.base.image, styles[variant].image]}
        />

        {editable ? (
          <View style={styles.base.editOverlay}>
            <MaterialIcons
              name="edit"
              color="#fff"
              size={22}
            />
          </View>
        ) : null}
      </View>

      <View style={[styles.base.content, styles[variant].content]}>
        <Text
          numberOfLines={variant === 'default' && role ? 1 : 2}
          style={[styles.base.name, styles[variant].name]}
        >
          {people.name}
        </Text>

        {variant === 'horizontal' ? (
          <Text
            numberOfLines={1}
            style={styles.horizontal.meta}
          >
            Personnalité
          </Text>
        ) : null}

        {role ? (
          <Text
            numberOfLines={1}
            style={[styles.base.role, styles[variant].role]}
          >
            {role}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = {
  base: StyleSheet.create({
    container: {
      alignItems: 'center',
    },
    image: {
      aspectRatio: 1 / 1,
      borderColor: '#E5E7EB',
      borderRadius: 999,
      borderWidth: 1.5,
    },
    editOverlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      backgroundColor: 'rgba(17, 24, 39, 0.55)',
      borderRadius: 999,
      justifyContent: 'center',
    },
    content: {},
    name: {
      color: '#111827',
    },
    role: {
      color: '#6B7280',
      fontSize: 12,
    },
  }),

  default: StyleSheet.create({
    container: {
      width: 110,
    },
    image: {
      width: 110,
    },
    content: {
      alignItems: 'center',
      gap: 2,
      marginTop: 8,
    },
    name: {
      fontSize: 13,
      fontWeight: '600',
      textAlign: 'center',
    },
    role: {
      fontWeight: '500',
      textAlign: 'center',
    },
  }),

  horizontal: StyleSheet.create({
    container: {
      backgroundColor: '#F9FAFB',
      borderColor: '#F3F4F6',
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 12,
      padding: 8,
    },
    image: {
      width: 64,
    },
    content: {
      flex: 1,
    },
    name: {
      fontSize: 15,
      fontWeight: '700',
      lineHeight: 20,
    },
    meta: {
      color: '#6B7280',
      fontSize: 12,
      fontWeight: '500',
      marginTop: 4,
    },
    role: {
      alignSelf: 'flex-start',
      backgroundColor: '#F3F4F6',
      borderRadius: 999,
      color: '#374151',
      fontSize: 11,
      fontWeight: '600',
      marginTop: 6,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
  }),
} satisfies Record<'base' | NonNullable<Props['variant']>, Record<string, any>>;