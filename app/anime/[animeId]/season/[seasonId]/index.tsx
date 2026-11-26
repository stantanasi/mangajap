import { Season } from '@/models';
import { useAppSelector } from '@/redux/store';
import SeasonScreen from '@/screens/season/SeasonScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  animeId: string;
  seasonId: string;
};

export default function AnimeSeasonPage() {
  const params = useLocalSearchParams<Params>();
  const season = useAppSelector((state) => {
    return Season.redux.selectors.selectById(state, params.seasonId, {
      include: {
        anime: true,
      },
    });
  });

  return (
    <>
      <Head>
        <title>{season && season.anime && `${season.anime.title} - Saison ${season.number} - Anime | MangaJap`}</title>
      </Head>

      <SeasonScreen animeId={params.animeId} seasonId={params.seasonId} />
    </>
  );
}
