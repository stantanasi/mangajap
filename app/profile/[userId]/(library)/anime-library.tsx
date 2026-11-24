import LibraryScreen from '@/screens/library/LibraryScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  userId: string;
};

export default function UserAnimeLibraryPage() {
  const params = useLocalSearchParams<Params>();

  return (
    <>
      <Head>
        <title>Bibliothèque animes | MangaJap</title>
      </Head>

      <LibraryScreen type="anime-library" userId={params.userId} />
    </>
  );
}
