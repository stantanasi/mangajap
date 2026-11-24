import AuthGuard from '@/guards/AuthGuard';
import ProfileEditScreen from '@/screens/profile-edit/ProfileEditScreen';
import Head from 'expo-router/head';

export default function ProfileEditPage() {
  return (
    <AuthGuard>
      <Head>
        <title>Modifier le profil | MangaJap</title>
      </Head>

      <ProfileEditScreen />
    </AuthGuard>
  );
}