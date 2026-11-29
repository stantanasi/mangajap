import ProgressBar from '@/components/atoms/ProgressBar';
import RefreshControl from '@/components/atoms/RefreshControl';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import Tabs from '@/components/organisms/Tabs';
import { useAuthContext } from '@/contexts/AuthContext';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useManga } from './hooks/useManga';
import AboutTab from './tabs/AboutTab';
import ChaptersTab from './tabs/ChaptersTab';

type Props = {
  mangaId: string;
};

export default function MangaScreen(props: Props) {
  const { isAuthenticated } = useAuthContext();
  const { isLoading, manga } = useManga(props);

  if (!manga) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Tabs.Container
        title={manga.title}
        menuItems={isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/manga/[mangaId]/edit',
              params: { mangaId: manga.id },
            }),
          },
        ] : []}
        TabBarComponent={(props) => (<>
          {isAuthenticated ? <ProgressBar progress={manga.progress} /> : null}
          <Tabs.Bar {...props} />
        </>)}
      >
        <Tabs.Tab name="À propos">
          <AboutTab
            isLoading={isLoading}
            manga={manga}
          />
        </Tabs.Tab>

        <Tabs.Tab name="Chapitres">
          <ChaptersTab
            isLoading={isLoading}
            manga={manga}
          />
        </Tabs.Tab>
      </Tabs.Container>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
  },
});
