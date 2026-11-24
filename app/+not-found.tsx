import NotFoundScreen from '@/screens/not-found/NotFoundScreen';
import Head from 'expo-router/head';

export default function NotFoundPage() {
  return (
    <>
      <Head>
        <title>Page non trouvée | MangaJap</title>
      </Head>

      <NotFoundScreen />
    </>
  );
}
