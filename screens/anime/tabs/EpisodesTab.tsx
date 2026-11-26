import EpisodeCard from '@/components/molecules/EpisodeCard';
import ExpandableFloatingActionButton from '@/components/molecules/ExpandableFloatingActionButton';
import SeasonCard from '@/components/molecules/SeasonCard';
import Tabs from '@/components/organisms/Tabs';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Anime, Episode, Season } from '@/models';
import EpisodeModal from '@/screens/anime/modals/EpisodeModal';
import MarkPreviousAsWatchedModal from '@/screens/anime/modals/MarkPreviousAsWatchedModal';
import SeasonModal from '@/screens/anime/modals/SeasonModal';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  isLoading: boolean;
  anime: Anime;
  style?: StyleProp<ViewStyle>;
};

export default function EpisodesTab({ isLoading, anime, style }: Props) {
  const { isOffline } = useAppContext();
  const { user } = useAuthContext();
  const [expandedSeasons, setExpandedSeasons] = useState<{ [seasonId: string]: boolean; }>({});
  const [updating, setUpdating] = useState<{ [id: string]: boolean; }>({});
  const [selectedSeasonId, setSelectedSeasonId] = useState<string>();
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>();
  const [previousUnwatched, setPreviousUnwatched] = useState<(Season | Episode)[]>();

  const sections = useMemo(() => {
    return [
      ...(anime.seasons?.filter((s) => s.number !== 0) ?? []),
      ...(anime.seasons?.filter((s) => s.number === 0) ?? []),
    ].map((season) => ({
      season: season,
      data: season.episodes ?? [],
    }));
  }, [anime.seasons]);

  const findPreviousSeasonsEpisodes = (item: Season | Episode) => {
    const previous: (Season | Episode)[] = [];

    for (const section of sections) {
      if (section.season.id === item.id) {
        return previous;
      }

      for (const episode of section.data) {
        if (episode.id === item.id) {
          return previous;
        }
        previous.push(episode);
      }

      previous.push(section.season);
    }

    return previous;
  };

  return (
    <View style={[styles.container, style]}>
      <Tabs.SectionList
        sections={sections.map((section) => ({
          ...section,
          data: expandedSeasons[section.season.id] ? section.data : [],
        }))}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { season } }) => (
          <SeasonCard
            isLoading={isLoading}
            season={season}
            onWatchedChange={(value) => {
              if (!value) return;

              const previousUnwatched = findPreviousSeasonsEpisodes(season)
                .filter((value) => value instanceof Season
                  ? value.episodes?.some((e) => !e['episode-entry'])
                  : !value['episode-entry']
                );

              if (previousUnwatched.length > 0) {
                setPreviousUnwatched(previousUnwatched);
              }
            }}
            updating={updating[season.id]}
            onUpdatingChange={(value) => setUpdating((prev) => ({
              ...prev,
              [season.id]: value,
              ...season.episodes?.reduce((acc, episode) => {
                acc[episode.id] = value;
                return acc;
              }, {} as typeof updating),
            }))}
            onEpisodeUpdatingChange={(id, value) => setUpdating((prev) => ({ ...prev, [id]: value }))}
            expanded={expandedSeasons[season.id]}
            onExpandedChange={(value) => setExpandedSeasons((prev) => ({ ...prev, [season.id]: value }))}
            onPress={() => router.navigate({
              pathname: '/anime/[animeId]/season/[seasonId]',
              params: { animeId: anime.id, seasonId: season.id },
            })}
            style={{
              marginTop: 5,
              marginHorizontal: 16,
            }}
          />
        )}
        renderSectionFooter={() => <View style={{ height: 5 }} />}
        renderItem={({ item, section: { season } }) => (
          <EpisodeCard
            isLoading={isLoading}
            episode={item}
            onWatchedChange={(value) => {
              if (!value) return;

              const previousUnwatched = findPreviousSeasonsEpisodes(item)
                .filter((value) => value instanceof Season
                  ? value.episodes?.some((e) => !e['episode-entry'])
                  : !value['episode-entry']
                );

              if (previousUnwatched.length > 0) {
                setPreviousUnwatched(previousUnwatched);
              }
            }}
            updating={updating[item.id]}
            onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [item.id]: value }))}
            onPress={() => setSelectedEpisodeId(item.id)}
            style={{
              marginHorizontal: 16,
            }}
          />
        )}
        SectionSeparatorComponent={() => <View style={{ height: 10 }} />}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
        removeClippedSubviews
        contentContainerStyle={{
          paddingVertical: 11,
        }}
      />

      {!isOffline && !isLoading && user ? (
        <ExpandableFloatingActionButton
          icon="add"
          menuItems={[
            {
              icon: 'library-add',
              label: 'Saison',
              onPress: () => router.navigate({
                pathname: '/anime/[animeId]/season/create',
                params: { animeId: anime.id },
              }),
            },
            {
              icon: 'library-add',
              label: 'Épisode',
              onPress: () => router.navigate({
                pathname: '/anime/[animeId]/episode/create',
                params: { animeId: anime.id },
              }),
            },
          ]}
        />
      ) : null}

      <SeasonModal
        isLoading={isLoading}
        season={anime.seasons?.find((season) => season.id === selectedSeasonId)}
        anime={anime}
        onWatchedChange={(value) => {
          if (!value) return;

          const selectedSeason = anime.seasons?.find((season) => season.id === selectedSeasonId);
          if (!selectedSeason) return;

          const previousUnwatched = findPreviousSeasonsEpisodes(selectedSeason)
            .filter((value) => value instanceof Season
              ? value.episodes?.some((e) => !e['episode-entry'])
              : !value['episode-entry']
            );

          if (previousUnwatched.length > 0) {
            setPreviousUnwatched(previousUnwatched);
          }
        }}
        updating={selectedSeasonId ? updating[selectedSeasonId] : false}
        onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [selectedSeasonId ?? '']: value }))}
        onEpisodeUpdatingChange={(id, value) => setUpdating((prev) => ({ ...prev, [id]: value }))}
        onRequestClose={() => setSelectedSeasonId(undefined)}
        visible={!!selectedSeasonId}
      />

      <EpisodeModal
        isLoading={isLoading}
        episode={(() => {
          for (const season of anime.seasons ?? []) {
            for (const episode of season.episodes ?? []) {
              if (episode.id === selectedEpisodeId) {
                return episode.copy({ season: season });
              }
            }
          }
        })()}
        anime={anime}
        onWatchedChange={(value) => {
          if (!value) return;

          const selectedEpisode = anime.seasons
            ?.flatMap((season) => season.episodes ?? [])
            .find((episode) => episode.id === selectedEpisodeId);
          if (!selectedEpisode) return;

          const previousUnwatched = findPreviousSeasonsEpisodes(selectedEpisode)
            .filter((value) => value instanceof Season
              ? value.episodes?.some((e) => !e['episode-entry'])
              : !value['episode-entry']
            );

          if (previousUnwatched.length > 0) {
            setPreviousUnwatched(previousUnwatched);
          }
        }}
        updating={selectedEpisodeId ? updating[selectedEpisodeId] : false}
        onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [selectedEpisodeId ?? '']: value }))}
        onRequestClose={() => setSelectedEpisodeId(undefined)}
        visible={!!selectedEpisodeId}
      />

      <MarkPreviousAsWatchedModal
        previousUnwatched={previousUnwatched ?? []}
        onUpdatingChange={(updating) => setUpdating((prev) => ({ ...prev, ...updating }))}
        onRequestClose={() => setPreviousUnwatched(undefined)}
        visible={!!previousUnwatched}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
