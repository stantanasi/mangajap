import ProfileScreen from '@/screens/profile/ProfileScreen';
import Head from 'expo-router/head';

export default function ProfilePage() {
  return (
    <>
      <Head>
        <title>Profil | MangaJap</title>
      </Head>

      <ProfileScreen />
    </>
  );
}
