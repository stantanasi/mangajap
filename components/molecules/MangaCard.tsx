import Checkbox from '@/components/atoms/Checkbox';
import Image from '@/components/atoms/Image';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Franchise, Manga, MangaEntry, Staff, User } from '@/models';
import { FranchiseRole } from '@/models/franchise.model';
import { StaffRole } from '@/models/staff.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { useState } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  isLoading: boolean;
  manga: Manga;
  franchise?: Franchise;
  staff?: Staff;
  showCheckbox?: boolean;
  variant?: 'default' | 'horizontal';
  editable?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function MangaCard({
  isLoading,
  manga,
  franchise,
  staff,
  showCheckbox = true,
  variant = 'default',
  editable = false,
  style,
  ...props
}: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated } = useAuthContext();
  const [isUpdating, setIsUpdating] = useState(false);

  const updateMangaEntry = async (add: boolean) => {
    const entry = manga['manga-entry'] ?? new MangaEntry({
      manga: manga,
    });
    entry.isAdd = add;
    await entry.save();

    MangaEntry.redux.sync(dispatch, entry, {
      user: new User({ id: 'me' }),
      manga: manga,
    });
  };

  const role = franchise ? FranchiseRole[franchise.role]
    : staff ? StaffRole[staff.role]
      : null;

  return (
    <Pressable
      {...props}
      style={[styles.base.container, styles[variant].container, style]}
    >
      <View>
        <Image
          source={{ uri: manga.poster ?? undefined }}
          placeholder={manga.title}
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
          style={[styles.base.title, styles[variant].title]}
        >
          {manga.title}
        </Text>

        {variant === 'horizontal' ? (
          <Text
            numberOfLines={1}
            style={styles.horizontal.meta}
          >
            {[
              'Manga',
              manga.startDate?.getFullYear(),
            ].filter(Boolean).join(' · ')}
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

      {!isOffline && !isLoading && isAuthenticated && showCheckbox ? (
        <Checkbox
          value={manga['manga-entry']?.isAdd ?? false}
          onValueChange={(value) => {
            setIsUpdating(true);

            updateMangaEntry(value)
              .catch((err) => notify.error('manga_entry_update', err))
              .finally(() => setIsUpdating(false));
          }}
          loading={isUpdating}
          style={[styles.base.checkbox, styles[variant].checkbox]}
        />
      ) : null}
    </Pressable>
  );
}

const styles = {
  base: StyleSheet.create({
    container: {},
    image: {
      aspectRatio: 2 / 3,
      borderRadius: 12,
    },
    editOverlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      backgroundColor: 'rgba(17, 24, 39, 0.55)',
      borderRadius: 12,
      justifyContent: 'center',
    },
    content: {},
    title: {
      color: '#111827',
    },
    role: {
      color: '#6B7280',
      fontSize: 12,
    },
    checkbox: {},
  }),

  default: StyleSheet.create({
    container: {
      width: 130,
    },
    image: {},
    content: {
      gap: 2,
      marginTop: 6,
    },
    title: {
      fontSize: 13,
      fontWeight: '600',
    },
    role: {
      fontWeight: '500',
    },
    checkbox: {
      position: 'absolute',
      right: 6,
      top: 6,
    },
  }),

  horizontal: StyleSheet.create({
    container: {
      alignItems: 'center',
      backgroundColor: '#F9FAFB',
      borderColor: '#F3F4F6',
      borderRadius: 14,
      borderWidth: 1,
      flexDirection: 'row',
      gap: 12,
      padding: 8,
    },
    image: {
      borderRadius: 10,
      width: 72,
    },
    content: {
      flex: 1,
    },
    title: {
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
      marginTop: 8,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    checkbox: {},
  }),
} satisfies Record<'base' | NonNullable<Props['variant']>, Record<string, any>>;