import HomeScreen from '@/screens/home/HomeScreen';
import Head from 'expo-router/head';

export default function HomePage() {
  return (
    <>
      <Head>
        <title>MangaJap</title>
      </Head>

      <HomeScreen />
    </>
  );
}