import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import EpisodeCard from '@/components/molecules/EpisodeCard';
import Header from '@/components/molecules/Header';
import SectionHeader from '@/components/molecules/SectionHeader';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSeason } from './hooks/useSeason';

type Props = {
  animeId: string;
  seasonId: string;
};

export default function SeasonScreen(props: Props) {
  const { isOffline } = useAppContext();
  const { isAuthenticated } = useAuthContext();
  const { isLoading, season } = useSeason(props);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);

  if (!season) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={season.anime?.title}
        menuItems={!isOffline && !isLoading && isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/anime/[animeId]/season/[seasonId]/edit',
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
          source={{ uri: season.poster ?? undefined }}
          autoHeight
          placeholder={`Saison ${season.number}`}
          style={styles.poster}
        />

        {season.anime ? (
          <Text
            onPress={() => router.navigate({
              pathname: '/anime/[animeId]',
              params: { animeId: props.animeId },
            })}
            style={styles.animeTitle}
          >
            {season.anime.title}
          </Text>
        ) : null}

        <Text style={styles.title}>
          {season.title?.trim() || `Saison ${season.number}`}
        </Text>

        <Text style={styles.infos}>
          {[
            `Saison ${season.number}`,
            season.startDate && season.endDate
              ? `Du ${season.startDate.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })} au ${season.endDate.toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}`
              : season.startDate
                ? `Depuis le ${season.startDate.toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  timeZone: 'UTC',
                })}`
                : null,
            `${season.episodeCount} épisode${season.episodeCount > 1 ? 's' : ''}`,
          ].filter((value) => !!value).join(' · ')}
        </Text>

        {season.rating ? (
          <View style={styles.rating}>
            <MaterialIcons
              name="star"
              size={18}
              color="#F59E0B"
            />
            <Text style={styles.score}>
              {season.rating.toFixed(1)}
              <Text style={styles.scoreMax}>
                /5
              </Text>
            </Text>
          </View>
        ) : null}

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
          style={[styles.overview, !season.overview && styles.empty]}
        >
          {season.overview?.trim() || 'Aucun synopsis disponible pour cette saison.'}
        </Text>

        <SectionHeader
          title={`Épisodes (${season.episodes?.length ?? 0})`}
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        <View style={styles.episodes}>
          {season.episodes?.map((episode) => (
            <EpisodeCard
              key={episode.id}
              isLoading={isLoading}
              episode={episode}
              onPress={() => router.navigate({
                pathname: '/anime/[animeId]/episode/[episodeId]',
                params: { animeId: props.seasonId, episodeId: episode.id },
              })}
            />
          ))}

          {(season.episodes?.length ?? 0) <= 0 ? (
            <Text style={styles.empty}>
              Aucun épisode répertorié pour cette saison.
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
  poster: {
    width: 170,
    alignSelf: 'center',
    aspectRatio: 2 / 3,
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
  overview: {
    color: '#374151',
    fontSize: 15,
  },
  empty: {
    color: '#6B7280',
    fontSize: 14,
    fontStyle: 'italic',
  },
  episodes: {
    gap: 12,
  },
});