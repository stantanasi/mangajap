import SearchScreen from '@/screens/search/SearchScreen';
import Head from 'expo-router/head';

export default function SearchPage() {
  return (
    <>
      <Head>
        <title>Rechercher | MangaJap</title>
      </Head>

      <SearchScreen />
    </>
  );
}