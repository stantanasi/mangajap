import Checkbox from '@/components/atoms/Checkbox';
import Image from '@/components/atoms/Image';
import ProgressBar from '@/components/atoms/ProgressBar';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chapter, ChapterEntry, User, Volume, VolumeEntry } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  isLoading: boolean;
  volume: Volume;
  onReadChange?: (value: boolean) => void;
  updating?: boolean;
  onUpdatingChange?: (value: boolean) => void;
  onChapterUpdatingChange?: (id: string, value: boolean) => void;
  expanded?: boolean;
  onExpandedChange?: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export default function VolumeCard({
  isLoading,
  volume,
  onReadChange = () => { },
  updating = false,
  onUpdatingChange = () => { },
  onChapterUpdatingChange = () => { },
  expanded = false,
  onExpandedChange = () => { },
  style,
  ...props
}: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();

  const updateVolumeEntry = async (add: boolean) => {
    if (!user) return;

    if (add && !volume['volume-entry']) {
      const volumeEntry = new VolumeEntry({
        user: new User({ id: user.id }),
        volume: volume,
      });
      await volumeEntry.save();

      VolumeEntry.redux.sync(dispatch, volumeEntry, {
        volume: volume,
      });
    } else if (!add && volume['volume-entry']) {
      await volume['volume-entry'].delete();

      VolumeEntry.redux.sync(dispatch, volume['volume-entry'], {
        volume: volume,
      });
    }

    const updateChapterEntry = async (chapter: Chapter) => {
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

    await Promise.all(volume.chapters?.map(async (chapter) => {
      onChapterUpdatingChange(chapter.id, true);

      await updateChapterEntry(chapter)
        .catch((err) => notify.error('chapter_entry_update', err))
        .finally(() => onChapterUpdatingChange(chapter.id, false));
    }) ?? []);
  };

  return (
    <Pressable
      {...props}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: volume.cover ?? undefined }}
        placeholder={`T${volume.number}`}
        style={styles.cover}
      />

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={styles.number}
        >
          Tome {volume.number}
        </Text>

        {volume.title ? (
          <Text
            numberOfLines={1}
            style={styles.title}
          >
            {volume.title}
          </Text>
        ) : null}

        <Text
          numberOfLines={1}
          style={styles.meta}
        >
          {[
            `${isAuthenticated ? `${volume.chapterReadCount} / ` : ''}${volume.chapterCount} ${volume.chapterCount > 1 ? 'chapitres' : 'chapitre'}`,
            volume.publishedDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              timeZone: 'UTC',
            }),
          ].filter(Boolean).join(' · ')}
        </Text>

        {isAuthenticated ? (
          <ProgressBar
            progress={volume.progress}
            style={styles.progress}
          />
        ) : null}
      </View>

      <View
        style={{
          alignItems: 'center',
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <MaterialIcons
          name={expanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
          size={20}
          color="#374151"
          onPress={() => onExpandedChange(!expanded)}
          style={{
            backgroundColor: '#F3F4F6',
            borderRadius: 999,
            padding: 5,
          }}
        />

        {!isOffline && !isLoading && user ? (
          <Checkbox
            value={!!volume['volume-entry']}
            onValueChange={(value) => {
              onReadChange(value);
              onUpdatingChange(true);

              updateVolumeEntry(value)
                .catch((err) => notify.error('volume_entry_update', err))
                .finally(() => onUpdatingChange(false));
            }}
            loading={updating}
          />
        ) : null}
      </View>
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
    padding: 8,
  },
  cover: {
    width: 80,
    aspectRatio: 2 / 3,
    borderRadius: 10,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  number: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  title: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '500',
  },
  meta: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500',
  },
  progress: {
    borderRadius: 999,
    marginTop: 4,
  },
});