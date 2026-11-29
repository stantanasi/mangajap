import Button from '@/components/atoms/Button';
import Divider from '@/components/atoms/Divider';
import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import SectionHeader from '@/components/atoms/SectionHeader';
import AnimeCard from '@/components/molecules/AnimeCard';
import Header from '@/components/molecules/Header';
import MangaCard from '@/components/molecules/MangaCard';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Follow, User } from '@/models';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProfile } from './hooks/useProfile';

type Props = {
  userId?: string;
};

export default function ProfileScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { user: authenticatedUser } = useAuthContext();
  const { isLoading, user, followingUser, followedByUser } = useProfile(props);
  const [isFollowUpdating, setIsFollowUpdating] = useState(false);

  const userId = props.userId ?? authenticatedUser?.id;

  if (!userId) {
    return (
      <SafeAreaView
        style={[styles.container, {
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          paddingVertical: 16,
        }]}
      >
        <Image
          source={require('@/assets/icon.png')}
          style={{
            width: 64,
            height: 64,
            borderColor: '#F3F4F6',
            borderRadius: 18,
            borderWidth: 1,
            marginBottom: 16,
          }}
        />

        <Text
          style={{
            color: '#111827',
            fontSize: 24,
            fontWeight: '800',
            textAlign: 'center',
          }}
        >
          Vous n'êtes pas connecté
        </Text>

        <Text
          style={{
            color: '#6B7280',
            fontSize: 15,
            marginTop: 8,
            textAlign: 'center',
          }}
        >
          Connectez-vous pour accéder à votre profil, vos statistiques et votre bibliothèque.
        </Text>

        <Button
          title="Se connecter"
          onPress={() => router.navigate('/(auth)/login')}
          style={{
            marginTop: 28,
            minWidth: 200,
          }}
        />
      </SafeAreaView>
    );
  }

  if (!user || followingUser === undefined || followedByUser === undefined) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const animeLibrary = user['anime-library']
    ?.map((entry) => entry.anime?.copy({ 'anime-entry': entry }))
    .filter((anime) => !!anime) ?? [];

  const animeFavorites = user['anime-favorites']
    ?.map((entry) => entry.anime?.copy({ 'anime-entry': entry }))
    .filter((anime) => !!anime) ?? [];

  const mangaLibrary = user['manga-library']
    ?.map((entry) => entry.manga?.copy({ 'manga-entry': entry }))
    .filter((manga) => !!manga) ?? [];

  const mangaFavorites = user['manga-favorites']
    ?.map((entry) => entry.manga?.copy({ 'manga-entry': entry }))
    .filter((manga) => !!manga) ?? [];

  const updateFollow = async () => {
    if (!authenticatedUser) return;

    if (!followingUser) {
      const followingUser = new Follow({
        follower: new User({ id: authenticatedUser.id }),
        followed: user,
      });
      await followingUser.save();

      Follow.redux.sync(dispatch, followingUser, {
        follower: new User({ id: authenticatedUser.id }),
        followed: user,
      });
    } else {
      await followingUser.delete();

      Follow.redux.sync(dispatch, followingUser, {
        follower: new User({ id: authenticatedUser.id }),
        followed: user,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={user.pseudo}
        canGoBack={!!props.userId}
        menuItems={user.id === authenticatedUser?.id ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/profile/edit',
              params: { userId: user.id },
            }),
          },
          {
            icon: 'settings',
            onPress: () => router.navigate('/settings'),
          },
        ] : []}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
        }}
      >
        <Image
          source={{ uri: user.avatar ?? undefined }}
          placeholder={(user.name?.trim() || user.pseudo)
            .split(' ')
            .map((part) => part[0])
            .join('')
            .toUpperCase()}
          style={styles.avatar}
        />

        <Text style={styles.username}>
          {user.name || user.pseudo}
        </Text>

        <Text style={styles.pseudo}>
          @{user.pseudo}
        </Text>

        {followedByUser ? (
          <View style={styles.followsYouBadge}>
            <Text style={styles.followsYouText}>
              Vous suit
            </Text>
          </View>
        ) : null}

        {user.bio ? (
          <Text style={styles.biography}>
            {user.bio}
          </Text>
        ) : null}

        <View style={styles.followCard}>
          <Pressable
            onPress={() => router.navigate({
              pathname: '/profile/[userId]/followers',
              params: { userId: user.id },
            })}
            style={styles.followStat}
          >
            <Text style={styles.followStatValue}>
              {user.followersCount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
            </Text>
            <Text style={styles.followStatLabel}>
              Abonnés
            </Text>
          </Pressable>

          <Divider vertical />

          <Pressable
            onPress={() => router.navigate({
              pathname: '/profile/[userId]/following',
              params: { userId: user.id },
            })}
            style={styles.followStat}
          >
            <Text style={styles.followStatValue}>
              {user.followingCount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
            </Text>
            <Text style={styles.followStatLabel}>
              Abonnements
            </Text>
          </Pressable>
        </View>

        {authenticatedUser && user.id !== authenticatedUser.id ? (
          <Button
            title={followingUser ? 'Abonné' : "S'abonner"}
            loading={isFollowUpdating}
            disabled={isOffline || isLoading || isFollowUpdating}
            variant={followingUser ? 'secondary' : 'primary'}
            onPress={() => {
              setIsFollowUpdating(true);

              updateFollow()
                .catch((err) => notify.error('follow_update', err))
                .finally(() => setIsFollowUpdating(false));
            }}
            style={{
              marginTop: 14,
            }}
          />
        ) : null}

        <SectionHeader
          title='Statistiques'
          style={{
            marginBottom: 12,
            marginTop: 24,
          }}
        />

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            { label: 'Animés suivis', value: user.followedAnimeCount },
            { label: 'Épisodes vus', value: user.episodesWatch },
            { label: 'Mangas suivis', value: user.followedMangaCount },
            { label: 'Tomes lus', value: user.volumesRead },
            { label: 'Chapitres lus', value: user.chaptersRead },
          ]}
          keyExtractor={(item) => item.label}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          renderItem={({ item }) => (
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {item.value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
              </Text>
              <Text style={styles.statLabel}>
                {item.label}
              </Text>
            </View>
          )}
          contentContainerStyle={{
            paddingHorizontal: 16,
          }}
          style={{
            marginHorizontal: -16,
          }}
        />

        <Divider style={{ marginTop: 24 }} />

        <SectionHeader
          title='Animés'
          onSeeAll={() => router.navigate({
            pathname: '/profile/[userId]/anime-library',
            params: { userId: user.id },
          })}
          style={{
            marginBottom: 12,
            marginTop: 24,
          }}
        />

        {animeLibrary.length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={animeLibrary}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <AnimeCard
                isLoading={isLoading}
                anime={item}
                showCheckbox={false}
                onPress={() => router.navigate({
                  pathname: '/anime/[animeId]',
                  params: { animeId: item.id },
                })}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{
              paddingHorizontal: 16,
            }}
            style={{
              marginHorizontal: -16,
            }}
          />
        ) : (
          <Text style={styles.empty}>
            Aucun animé dans la bibliothèque.
          </Text>
        )}

        {animeFavorites.length > 0 ? (<>
          <SectionHeader
            title='Animés préférés'
            onSeeAll={() => router.navigate({
              pathname: '/profile/[userId]/anime-favorites',
              params: { userId: user.id },
            })}
            style={{
              marginBottom: 12,
              marginTop: 16,
            }}
          />

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={animeFavorites}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <AnimeCard
                isLoading={isLoading}
                anime={item}
                onPress={() => router.navigate({
                  pathname: '/anime/[animeId]',
                  params: { animeId: item.id },
                })}
                showCheckbox={false}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{
              paddingHorizontal: 16,
            }}
            style={{
              marginHorizontal: -16,
            }}
          />
        </>) : null}

        <Divider style={{ marginTop: 24 }} />

        <SectionHeader
          title='Mangas'
          onSeeAll={() => router.navigate({
            pathname: '/profile/[userId]/manga-library',
            params: { userId: user.id },
          })}
          style={{
            marginBottom: 12,
            marginTop: 24,
          }}
        />

        {mangaLibrary.length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={mangaLibrary}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MangaCard
                isLoading={isLoading}
                manga={item}
                onPress={() => router.navigate({
                  pathname: '/manga/[mangaId]',
                  params: { mangaId: item.id },
                })}
                showCheckbox={false}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{
              paddingHorizontal: 16,
            }}
            style={{
              marginHorizontal: -16,
            }}
          />
        ) : (
          <Text style={styles.empty}>
            Aucun manga dans la bibliothèque.
          </Text>
        )}

        {mangaFavorites.length > 0 ? (<>
          <SectionHeader
            title='Mangas préférés'
            onSeeAll={() => router.navigate({
              pathname: '/profile/[userId]/manga-favorites',
              params: { userId: user.id },
            })}
            style={{
              marginBottom: 12,
              marginTop: 16,
            }}
          />

          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={mangaFavorites}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MangaCard
                isLoading={isLoading}
                manga={item}
                onPress={() => router.navigate({
                  pathname: '/manga/[mangaId]',
                  params: { mangaId: item.id },
                })}
                showCheckbox={false}
              />
            )}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{
              paddingHorizontal: 16,
            }}
            style={{
              marginHorizontal: -16,
            }}
          />
        </>) : null}
      </ScrollView>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  avatar: {
    width: 96,
    height: 96,
    alignSelf: 'center',
    borderColor: '#E5E7EB',
    borderRadius: 999,
    borderWidth: 1,
  },
  username: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 14,
    textAlign: 'center',
  },
  pseudo: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
  biography: {
    color: '#374151',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  followsYouBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  followsYouText: {
    color: '#374151',
    fontSize: 11,
    fontWeight: '600',
  },
  followCard: {
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 18,
    paddingVertical: 12,
    width: '100%',
  },
  followStat: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  followStatValue: {
    color: '#111827',
    fontSize: 17,
    fontWeight: '800',
  },
  followStatLabel: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500',
  },
  statCard: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
    minWidth: 136,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statValue: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  statLabel: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    color: '#9CA3AF',
    fontSize: 13,
    fontStyle: 'italic',
  },
});