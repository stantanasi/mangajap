import Button from '@/components/atoms/Button';
import DateTimePicker from '@/components/atoms/DateTimePicker';
import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import ChapterCard from '@/components/molecules/ChapterCard';
import Header from '@/components/molecules/Header';
import SectionHeader from '@/components/molecules/SectionHeader';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chapter, ChapterEntry, User, VolumeEntry } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVolume } from './hooks/useVolume';

type Props = {
  mangaId: string;
  volumeId: string;
};

export default function VolumeScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();
  const { isLoading, volume } = useVolume(props);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [readDatePickerVisible, setReadDatePickerVisible] = useState(false);
  const [isSavingVolumeEntry, setIsSavingVolumeEntry] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);
  const [isSavingReadDate, setIsSavingReadDate] = useState(false);
  const [updatingChapterIds, setUpdatingChapterIds] = useState<Record<string, boolean>>({});

  if (!volume) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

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
      setUpdatingChapterIds((prev) => ({ ...prev, [chapter.id]: true }));

      await updateChapterEntry(chapter)
        .catch((err) => notify.error('chapter_entry_update', err))
        .finally(() => setUpdatingChapterIds((prev) => ({ ...prev, [chapter.id]: false })));
    }) ?? []);
  };

  const updateReadDate = async (date: Date) => {
    if (!volume['volume-entry']) return;

    volume['volume-entry'].readDate = date;
    await volume['volume-entry'].save();

    VolumeEntry.redux.sync(dispatch, volume['volume-entry'], {
      volume: volume,
    });
  };

  const updateRating = async (rating: number) => {
    if (!volume['volume-entry']) return;

    volume['volume-entry'].rating = rating;
    await volume['volume-entry'].save();

    VolumeEntry.redux.sync(dispatch, volume['volume-entry'], {
      volume: volume,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={volume.manga?.title}
        menuItems={!isOffline && !isLoading && isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/manga/[mangaId]/volume/[volumeId]/edit',
              params: props,
            }),
          },
        ] : []}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
        }}
      >
        <Image
          source={{ uri: volume.cover ?? undefined }}
          autoHeight
          placeholder={`Tome ${volume.number}`}
          style={styles.cover}
        />

        {volume.manga ? (
          <Text
            onPress={() => router.navigate({
              pathname: '/manga/[mangaId]',
              params: { mangaId: props.mangaId },
            })}
            style={styles.mangaTitle}
          >
            {volume.manga.title}
          </Text>
        ) : null}

        <Text style={styles.title}>
          {volume.title?.trim() || `Tome ${volume.number}`}
        </Text>

        <Text style={styles.infos}>
          {[
            `Tome ${volume.number}`,
            volume.publishedDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            }),
            `${volume.chapterCount} chapitre${volume.chapterCount > 1 ? 's' : ''}`,
            volume.startChapter !== null && volume.endChapter !== null
              ? `Ch. ${volume.startChapter} à ${volume.endChapter}`
              : volume.startChapter !== null
                ? `Dès le ch. ${volume.startChapter}`
                : null,
          ].filter((value) => !!value).join(' · ')}
        </Text>

        {volume.rating ? (
          <View style={styles.rating}>
            <MaterialIcons
              name="star"
              size={18}
              color="#F59E0B"
            />
            <Text style={styles.score}>
              {volume.rating.toFixed(1)}
              <Text style={styles.scoreMax}>
                /5
              </Text>
            </Text>
          </View>
        ) : null}

        {isAuthenticated ? (<>
          <Button
            title={volume['volume-entry'] ? 'Lu' : 'Marquer comme lu'}
            variant={volume['volume-entry'] ? 'primary' : 'secondary'}
            loading={isSavingVolumeEntry}
            disabled={isOffline || isLoading || isSavingVolumeEntry}
            onPress={() => {
              setIsSavingVolumeEntry(true);

              updateVolumeEntry(!volume['volume-entry'])
                .catch((err) => notify.error('volume_entry_update', err))
                .finally(() => setIsSavingVolumeEntry(false));
            }}
            style={{
              alignSelf: 'center',
              marginTop: 20,
            }}
          />

          {volume['volume-entry'] ? (<>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= (volume['volume-entry']?.rating ?? 0);

                return (
                  <MaterialIcons
                    key={star}
                    name={isFilled ? 'star' : 'star-border'}
                    size={28}
                    color={isFilled ? '#F59E0B' : '#D1D5DB'}
                    disabled={isOffline || isLoading || isSavingRating}
                    onPress={() => {
                      if (star === volume['volume-entry']?.rating) return;

                      setIsSavingRating(true);

                      updateRating(star)
                        .catch((err) => notify.error('volume_entry_update', err))
                        .finally(() => setIsSavingRating(false));
                    }}
                    style={[(isOffline || isLoading || isSavingRating) && { opacity: 0.5 }]}
                  />
                );
              })}
            </View>

            <View
              style={{
                alignItems: 'center',
                alignSelf: 'center',
                flexDirection: 'row',
                gap: 6,
                marginTop: 12,
              }}
            >
              <Pressable
                disabled={isOffline || isLoading || isSavingReadDate}
                onPress={() => setReadDatePickerVisible(true)}
                style={[{
                  alignItems: 'center',
                  backgroundColor: '#dcdcdd',
                  borderRadius: 360,
                  flexDirection: 'row',
                  gap: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }, (isOffline || isLoading || isSavingReadDate) && { opacity: 0.7 }]}
              >
                <Text
                  style={{
                    color: '#374151',
                    fontSize: 13,
                    fontWeight: '500',
                  }}
                >
                  Lu le {volume['volume-entry'].readDate.toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>

                {isSavingReadDate ? (
                  <ActivityIndicator
                    size={13}
                    color="#6B7280"
                  />
                ) : (
                  <MaterialIcons
                    name="edit"
                    size={13}
                    color="#6B7280"
                  />
                )}
              </Pressable>

              <DateTimePicker
                value={volume['volume-entry'].readDate}
                onValueChange={(value) => {
                  setIsSavingReadDate(true);

                  updateReadDate(value)
                    .catch((err) => notify.error('volume_entry_update', err))
                    .finally(() => setIsSavingReadDate(false));
                }}
                onRequestClose={() => setReadDatePickerVisible(false)}
                visible={readDatePickerVisible}
              />

              {volume['volume-entry'].readCount > 1 ? (
                <Text>
                  · {volume['volume-entry'].readCount} lectures
                </Text>
              ) : null}
            </View>
          </>) : null}
        </>) : null}

        <SectionHeader
          title="Synopsis"
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        <Text
          numberOfLines={isOverviewExpanded ? undefined : 5}
          onPress={() => setIsOverviewExpanded((prev) => !prev)}
          style={[styles.overview, !volume.overview && styles.empty]}
        >
          {volume.overview?.trim() || 'Aucun synopsis disponible pour ce tome.'}
        </Text>

        <SectionHeader
          title={`Chapitres (${volume.chapters?.length ?? 0})`}
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        <View style={styles.chapters}>
          {volume.chapters?.map((chapter) => (
            <ChapterCard
              key={chapter.id}
              isLoading={isLoading}
              chapter={chapter}
              updating={updatingChapterIds[chapter.id]}
              onPress={() => router.navigate({
                pathname: '/manga/[mangaId]/chapter/[chapterId]',
                params: { mangaId: props.mangaId, chapterId: chapter.id },
              })}
            />
          ))}

          {(volume.chapters?.length ?? 0) <= 0 ? (
            <Text style={styles.empty}>
              Aucun chapitre répertorié pour ce tome.
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  cover: {
    width: 170,
    alignSelf: 'center',
    aspectRatio: 2 / 3,
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden',
  },
  mangaTitle: {
    color: '#d40e0e',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
    textAlign: 'center',
  },
  title: {
    color: '#111827',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  infos: {
    color: '#6B7280',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  rating: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  score: {
    fontWeight: '700',
  },
  scoreMax: {
    color: '#6B7280',
    fontWeight: '400',
  },
  stars: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
  },
  overview: {
    color: '#374151',
    fontSize: 15,
  },
  empty: {
    color: '#6B7280',
    fontSize: 14,
    fontStyle: 'italic',
  },
  chapters: {
    gap: 12,
  },
});