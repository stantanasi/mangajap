import Checkbox from '@/components/atoms/Checkbox';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chapter, ChapterEntry, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { useEffect, useState } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Image from '../atoms/Image';

type Props = PressableProps & {
  isLoading: boolean;
  chapter: Chapter;
  updating?: boolean;
  onReadChange?: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export default function ChapterCard({
  isLoading,
  chapter,
  onReadChange = () => { },
  style,
  ...props
}: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { user } = useAuthContext();
  const [updating, setUpdating] = useState(props.updating ?? false);

  useEffect(() => {
    setUpdating(props.updating ?? false);
  }, [props.updating]);

  const updateChapterEntry = async (add: boolean) => {
    if (!user) return;

    if (add && !chapter['chapter-entry']) {
      const chapterEntry = new ChapterEntry({
        user: new User({ id: user.id }),
        chapter: chapter,
      });
      await chapterEntry.save();

      ChapterEntry.redux.sync(dispatch, chapterEntry, {
        chapter: chapter,
      });
    } else if (!add && chapter['chapter-entry']) {
      await chapter['chapter-entry'].delete();

      ChapterEntry.redux.sync(dispatch, chapter['chapter-entry'], {
        chapter: chapter,
      });
    }
  };

  return (
    <Pressable
      {...props}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: chapter.cover ?? undefined }}
        placeholder={`Ch. ${chapter.number}`}
        style={styles.cover}
      />

      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.number}>
          Chapitre {chapter.number}
        </Text>

        <Text style={styles.title}>
          {chapter.title?.trim() || `Chapitre ${chapter.number}`}
        </Text>

        <Text style={styles.infos}>
          {chapter.publishedDate?.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
          })}
        </Text>
      </View>

      {!isOffline && !isLoading && user ? (
        <Checkbox
          value={!!chapter['chapter-entry']}
          onValueChange={(value) => {
            onReadChange(value);
            setUpdating(true);

            updateChapterEntry(value)
              .catch((err) => notify.error('chapter_entry_update', err))
              .finally(() => setUpdating(false));
          }}
          loading={updating}
        />
      ) : null}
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
    gap: 14,
    padding: 12,
  },
  cover: {
    width: 64,
    aspectRatio: 2 / 3,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  number: {
    color: '#d40e0e',
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '600',
  },
  infos: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 2,
  },
});
