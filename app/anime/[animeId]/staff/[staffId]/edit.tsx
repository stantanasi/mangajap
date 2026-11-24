import AuthGuard from '@/guards/AuthGuard';
import StaffSaveScreen from '@/screens/staff-save/StaffSaveScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  animeId: string;
  staffId: string;
};

export default function AnimeStaffUpdatePage() {
  const params = useLocalSearchParams<Params>();

  return (
    <AuthGuard>
      <Head>
        <title>Modifier le staff - Anime | MangaJap</title>
      </Head>

      <StaffSaveScreen animeId={params.animeId} staffId={params.staffId} />
    </AuthGuard>
  );
}
