import Checkbox from '@/components/atoms/Checkbox';
import Image from '@/components/atoms/Image';
import ProgressBar from '@/components/atoms/ProgressBar';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Episode, EpisodeEntry, Season, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  isLoading: boolean;
  season: Season;
  onWatchedChange?: (value: boolean) => void;
  updating?: boolean;
  onUpdatingChange?: (value: boolean) => void;
  onEpisodeUpdatingChange?: (id: string, value: boolean) => void;
  expanded?: boolean;
  onExpandedChange?: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export default function SeasonCard({
  isLoading,
  season,
  onWatchedChange = () => { },
  updating = false,
  onUpdatingChange = () => { },
  onEpisodeUpdatingChange = () => { },
  expanded = false,
  onExpandedChange = () => { },
  style,
  ...props
}: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();

  const updateSeasonEpisodesEntries = async (add: boolean) => {
    if (!user) return;

    const updateEpisodeEntry = async (episode: Episode) => {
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

    await Promise.all(season.episodes?.map(async (episode) => {
      onEpisodeUpdatingChange(episode.id, true);

      await updateEpisodeEntry(episode)
        .catch((err) => notify.error('episode_entry_update', err))
        .finally(() => onEpisodeUpdatingChange(episode.id, false));
    }) ?? []);
  };

  return (
    <Pressable
      {...props}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: season.poster ?? undefined }}
        placeholder={season.number !== 0 ? `S${season.number}` : 'SP'}
        style={styles.poster}
      />

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={styles.number}
        >
          {season.number !== 0
            ? `Saison ${season.number}`
            : 'Épisodes spéciaux'}
        </Text>

        {season.title ? (
          <Text
            numberOfLines={1}
            style={styles.title}
          >
            {season.title}
          </Text>
        ) : null}

        <Text
          numberOfLines={1}
          style={styles.meta}
        >

          {[
            `${isAuthenticated ? `${season.episodeWatchedCount} / ` : ''}${season.episodeCount} ${season.episodeCount > 1 ? 'épisodes' : 'épisode'}`,
            season.startDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              timeZone: 'UTC',
            }),
          ].filter(Boolean).join(' · ')}
        </Text>

        {isAuthenticated ? (
          <ProgressBar
            progress={season.progress}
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
            value={season.episodeCount > 0 && season.episodeWatchedCount >= season.episodeCount}
            onValueChange={(value) => {
              onWatchedChange(value);
              onUpdatingChange(true);

              updateSeasonEpisodesEntries(value)
                .catch((err) => notify.error('episodes_entry_update', err))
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
  poster: {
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