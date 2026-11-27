import Checkbox from '@/components/atoms/Checkbox';
import Image from '@/components/atoms/Image';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Episode, EpisodeEntry, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { useEffect, useState } from 'react';
import { Pressable, PressableProps, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = PressableProps & {
  isLoading: boolean;
  episode: Episode;
  updating?: boolean;
  onWatchedChange?: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export default function EpisodeCard({
  isLoading,
  episode,
  onWatchedChange = () => { },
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

  return (
    <Pressable
      {...props}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: episode.poster ?? undefined }}
        placeholder={`Ep. ${episode.number}`}
        style={styles.poster}
      />

      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.number}>
          Épisode {episode.number}
        </Text>

        <Text numberOfLines={2} style={styles.title}>
          {episode.title?.trim() || `Épisode ${episode.number}`}
        </Text>

        <Text style={styles.infos}>
          {[
            episode.airDate?.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            }),
            episode.runtime > 0 ? `${episode.runtime} min` : null,
          ].filter((value) => !!value).join(' · ')}
        </Text>
      </View>

      {!isOffline && !isLoading && user ? (
        <Checkbox
          value={!!episode['episode-entry']}
          onValueChange={(value) => {
            onWatchedChange(value);
            setUpdating(true);

            updateEpisodeEntry(value)
              .catch((err) => notify.error('episode_entry_update', err))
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
  poster: {
    width: 112,
    aspectRatio: 16 / 9,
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
