import { Episode } from '@/models';
import { useAppSelector } from '@/redux/store';
import EpisodeScreen from '@/screens/episode/EpisodeScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  animeId: string;
  episodeId: string;
};

export default function AnimeEpisodePage() {
  const params = useLocalSearchParams<Params>();
  const episode = useAppSelector((state) => {
    return Episode.redux.selectors.selectById(state, params.episodeId, {
      include: {
        anime: true,
        season: true,
      },
    });
  });

  return (
    <>
      <Head>
        <title>{episode && episode.anime && episode.season && `${episode.anime.title} - Saison ${episode.season.number} Episode ${episode.number} - Anime | MangaJap`}</title>
      </Head>

      <EpisodeScreen animeId={params.animeId} episodeId={params.episodeId} />
    </>
  );
}
