import Button from '@/components/atoms/Button';
import DateTimePicker from '@/components/atoms/DateTimePicker';
import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import Header from '@/components/molecules/Header';
import SectionHeader from '@/components/molecules/SectionHeader';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { ChapterEntry, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useChapter } from './hooks/useChapter';

type Props = {
  mangaId: string;
  chapterId: string;
};

export default function ChapterScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();
  const { isLoading, chapter } = useChapter(props);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [readDatePickerVisible, setReadDatePickerVisible] = useState(false);
  const [isSavingChapterEntry, setIsSavingChapterEntry] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);
  const [isSavingReadDate, setIsSavingReadDate] = useState(false);

  if (!chapter) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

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

  const updateReadDate = async (date: Date) => {
    if (!chapter['chapter-entry']) return;

    chapter['chapter-entry'].readDate = date;
    await chapter['chapter-entry'].save();

    ChapterEntry.redux.sync(dispatch, chapter['chapter-entry'], {
      chapter: chapter,
    });
  };

  const updateRating = async (rating: number) => {
    if (!chapter['chapter-entry']) return;

    chapter['chapter-entry'].rating = rating;
    await chapter['chapter-entry'].save();

    ChapterEntry.redux.sync(dispatch, chapter['chapter-entry'], {
      chapter: chapter,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={chapter.manga?.title}
        
        menuItems={!isOffline && !isLoading && isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/manga/[mangaId]/chapter/[chapterId]/edit',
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
          source={{ uri: chapter.cover ?? undefined }}
          autoHeight
          placeholder={`Ch. ${chapter.number}`}
          style={styles.cover}
        />

        {chapter.manga ? (
          <Text
            onPress={() => router.navigate({
              pathname: '/manga/[mangaId]',
              params: { mangaId: props.mangaId },
            })}
            style={styles.mangaTitle}
          >
            {chapter.manga.title}
          </Text>
        ) : null}

        <Text style={styles.title}>
          {chapter.title?.trim() || `Chapitre ${chapter.number}`}
        </Text>

        <Text style={styles.infos}>
          {[
            `Chapitre ${chapter.number}`,
            chapter.volume ? `Tome ${chapter.volume.number}` : null,
            chapter.publishedDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            }),
          ].filter((value) => !!value).join(' · ')}
        </Text>

        {chapter.rating ? (
          <View style={styles.rating}>
            <MaterialIcons
              name="star"
              size={18}
              color="#F59E0B"
            />
            <Text style={styles.score}>
              {chapter.rating.toFixed(1)}
              <Text style={styles.scoreMax}>
                /5
              </Text>
            </Text>
          </View>
        ) : null}

        {isAuthenticated ? (<>
          <Button
            title={chapter['chapter-entry'] ? 'Lu' : 'Marquer comme lu'}
            variant={chapter['chapter-entry'] ? 'primary' : 'secondary'}
            loading={isSavingChapterEntry}
            disabled={isOffline || isLoading || isSavingChapterEntry}
            onPress={() => {
              setIsSavingChapterEntry(true);

              updateChapterEntry(!chapter['chapter-entry'])
                .catch((err) => notify.error('chapter_entry_update', err))
                .finally(() => setIsSavingChapterEntry(false));
            }}
            style={{
              alignSelf: 'center',
              marginTop: 20,
            }}
          />

          {chapter['chapter-entry'] ? (<>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= (chapter['chapter-entry']?.rating ?? 0);

                return (
                  <MaterialIcons
                    key={star}
                    name={isFilled ? 'star' : 'star-border'}
                    size={28}
                    color={isFilled ? '#F59E0B' : '#D1D5DB'}
                    disabled={isOffline || isLoading || isSavingRating}
                    onPress={() => {
                      if (star === chapter['chapter-entry']?.rating) return;

                      setIsSavingRating(true);

                      updateRating(star)
                        .catch((err) => notify.error('chapter_entry_update', err))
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
                  Lu le {chapter['chapter-entry'].readDate.toLocaleDateString('fr-FR', {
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
                value={chapter['chapter-entry'].readDate}
                onValueChange={(value) => {
                  setIsSavingReadDate(true);

                  updateReadDate(value)
                    .catch((err) => notify.error('chapter_entry_update', err))
                    .finally(() => setIsSavingReadDate(false));
                }}
                onRequestClose={() => setReadDatePickerVisible(false)}
                visible={readDatePickerVisible}
              />

              {chapter['chapter-entry'].readCount > 1 ? (
                <Text>
                  · {chapter['chapter-entry'].readCount} lectures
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
          style={[styles.overview, !chapter.overview && styles.empty]}
        >
          {chapter.overview?.trim() || 'Aucun synopsis disponible pour ce chapitre.'}
        </Text>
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
});