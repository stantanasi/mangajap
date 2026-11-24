import AuthGuard from '@/guards/AuthGuard';
import MangaSaveScreen from '@/screens/manga-save/MangaSaveScreen';
import Head from 'expo-router/head';

export default function MangaCreatePage() {
  return (
    <AuthGuard>
      <Head>
        <title>Ajouter un manga | MangaJap</title>
      </Head>

      <MangaSaveScreen />
    </AuthGuard>
  );
}
