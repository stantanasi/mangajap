import Button from '@/components/atoms/Button';
import DateTimePicker from '@/components/atoms/DateTimePicker';
import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import Header from '@/components/molecules/Header';
import SectionHeader from '@/components/molecules/SectionHeader';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { EpisodeEntry, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEpisode } from './hooks/useEpisode';

type Props = {
  animeId: string;
  episodeId: string;
};

export default function EpisodeScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();
  const { isLoading, episode } = useEpisode(props);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [watchedDatePickerVisible, setWatchedDatePickerVisible] = useState(false);
  const [isSavingEpisodeEntry, setIsSavingEpisodeEntry] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);
  const [isSavingWatchedDate, setIsSavingWatchedDate] = useState(false);

  if (!episode) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const updateEpisodeEntry = async (add: boolean) => {
    if (!user) return;

    if (add && !episode['episode-entry']) {
      const episodeEntry = new EpisodeEntry({
        user: new User({ id: user.id }),
        episode: episode,
      });
      await episodeEntry.save();

      EpisodeEntry.redux.sync(dispatch, episodeEntry, {
        episode: episode,
      });
    } else if (!add && episode['episode-entry']) {
      await episode['episode-entry'].delete();

      EpisodeEntry.redux.sync(dispatch, episode['episode-entry'], {
        episode: episode,
      });
    }
  };

  const updateWatchedDate = async (date: Date) => {
    if (!episode['episode-entry']) return;

    episode['episode-entry'].watchedDate = date;
    await episode['episode-entry'].save();

    EpisodeEntry.redux.sync(dispatch, episode['episode-entry'], {
      episode: episode,
    });
  };

  const updateRating = async (rating: number) => {
    if (!episode['episode-entry']) return;

    episode['episode-entry'].rating = rating;
    await episode['episode-entry'].save();

    EpisodeEntry.redux.sync(dispatch, episode['episode-entry'], {
      episode: episode,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={episode.anime?.title}
        menuItems={!isOffline && !isLoading && isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/anime/[animeId]/episode/[episodeId]/edit',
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
          source={{ uri: episode.poster ?? undefined }}
          autoHeight
          placeholder={`Épisode ${episode.number}`}
          style={styles.poster}
        />

        {episode.anime ? (
          <Text
            onPress={() => router.navigate({
              pathname: '/anime/[animeId]',
              params: { animeId: props.animeId },
            })}
            style={styles.animeTitle}
          >
            {episode.anime.title}
          </Text>
        ) : null}

        <Text style={styles.title}>
          {episode.title?.trim() || `Épisode ${episode.number}`}
        </Text>

        <Text style={styles.infos}>
          {[
            `Épisode ${episode.number}`,
            episode.season ? `Saison ${episode.season.number}` : null,
            episode.airDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            }),
            episode.runtime > 0 ? `${episode.runtime} min` : null,
          ].filter((value) => !!value).join(' · ')}
        </Text>

        {isAuthenticated ? (<>
          <Button
            title={episode['episode-entry'] ? 'Vu' : 'Marquer comme vu'}
            variant={episode['episode-entry'] ? 'primary' : 'secondary'}
            loading={isSavingEpisodeEntry}
            disabled={isOffline || isLoading || isSavingEpisodeEntry}
            onPress={() => {
              setIsSavingEpisodeEntry(true);

              updateEpisodeEntry(!episode['episode-entry'])
                .catch((err) => notify.error('episode_entry_update', err))
                .finally(() => setIsSavingEpisodeEntry(false));
            }}
            style={{
              alignSelf: 'center',
              marginTop: 20,
            }}
          />

          {episode['episode-entry'] ? (<>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= (episode['episode-entry']?.rating ?? 0);

                return (
                  <MaterialIcons
                    key={star}
                    name={isFilled ? 'star' : 'star-border'}
                    size={28}
                    color={isFilled ? '#F59E0B' : '#D1D5DB'}
                    disabled={isOffline || isLoading || isSavingRating}
                    onPress={() => {
                      if (star === episode['episode-entry']?.rating) return;

                      setIsSavingRating(true);

                      updateRating(star)
                        .catch((err) => notify.error('episode_entry_update', err))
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
                disabled={isOffline || isLoading || isSavingWatchedDate}
                onPress={() => setWatchedDatePickerVisible(true)}
                style={[{
                  alignItems: 'center',
                  backgroundColor: '#dcdcdd',
                  borderRadius: 360,
                  flexDirection: 'row',
                  gap: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                }, (isOffline || isLoading || isSavingWatchedDate) && { opacity: 0.7 }]}
              >
                <Text
                  style={{
                    color: '#374151',
                    fontSize: 13,
                    fontWeight: '500',
                  }}
                >
                  Vu le {episode['episode-entry'].watchedDate.toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </Text>

                {isSavingWatchedDate ? (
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
                value={episode['episode-entry'].watchedDate}
                onValueChange={(value) => {
                  setIsSavingWatchedDate(true);

                  updateWatchedDate(value)
                    .catch((err) => notify.error('episode_entry_update', err))
                    .finally(() => setIsSavingWatchedDate(false));
                }}
                onRequestClose={() => setWatchedDatePickerVisible(false)}
                visible={watchedDatePickerVisible}
              />

              {episode['episode-entry'].watchedCount > 1 ? (
                <Text>
                  · {episode['episode-entry'].watchedCount} visionnages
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
          style={[styles.overview, !episode.overview && styles.empty]}
        >
          {episode.overview?.trim() || 'Aucun synopsis disponible pour cet épisode.'}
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
  poster: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden',
  },
  animeTitle: {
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