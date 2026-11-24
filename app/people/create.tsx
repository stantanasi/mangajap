import AuthGuard from '@/guards/AuthGuard';
import PeopleSaveScreen from '@/screens/people-save/PeopleSaveScreen';
import Head from 'expo-router/head';

export default function PeopleCreatePage() {
  return (
    <AuthGuard>
      <Head>
        <title>Ajouter une personnalité | MangaJap</title>
      </Head>

      <PeopleSaveScreen />
    </AuthGuard>
  );
}
