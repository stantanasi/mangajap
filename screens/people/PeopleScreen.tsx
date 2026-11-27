import Divider from '@/components/atoms/Divider';
import Image from '@/components/atoms/Image';
import RefreshControl from '@/components/atoms/RefreshControl';
import AnimeCard from '@/components/molecules/AnimeCard';
import Header from '@/components/molecules/Header';
import MangaCard from '@/components/molecules/MangaCard';
import SectionHeader from '@/components/molecules/SectionHeader';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { router } from 'expo-router';
import { Fragment, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePeople } from './hooks/usePeople';

type Props = {
  peopleId: string;
};

export default function PeopleScreen(props: Props) {
  const { isOffline } = useAppContext();
  const { isAuthenticated } = useAuthContext();
  const { isLoading, people } = usePeople(props);
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  if (!people) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const infos = [
    people.height ? {
      label: 'Taille',
      value: `${people.height} cm`,
    } : null,
    people.birthday ? {
      label: 'Naissance',
      value: people.birthday.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
    } : null,
    !people.deathday && people.age ? {
      label: 'Âge',
      value: `${people.age} ans`,
    } : null,
    people.deathday ? {
      label: 'Décès',
      value: `${people.deathday.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })}${people.age ? ` (${people.age})` : ''}`,
    } : null,
  ].filter((item) => !!item);

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={people.name}
        menuItems={!isOffline && !isLoading && isAuthenticated ? [
          {
            icon: 'edit',
            onPress: () => router.navigate({
              pathname: '/people/[peopleId]/edit',
              params: props,
            }),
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
          source={{ uri: people.portrait ?? undefined }}
          placeholder={people.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .toUpperCase()}
          style={styles.portrait}
        />

        <Text style={styles.name}>
          {people.name}
        </Text>

        {infos.length > 0 ? (
          <View style={styles.infos}>
            {infos.map((item, index) => (
              <Fragment key={item.label}>
                {index > 0 ? <Divider vertical /> : null}

                <View style={styles.info}>
                  <Text style={styles.infoLabel}>
                    {item.label}
                  </Text>
                  <Text style={styles.infoValue}>
                    {item.value}
                  </Text>
                </View>
              </Fragment>
            ))}
          </View>
        ) : null}

        <SectionHeader
          title="Biographie"
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        <Text
          numberOfLines={isBioExpanded ? undefined : 5}
          onPress={() => setIsBioExpanded((prev) => !prev)}
          style={[styles.biography, !people.biography && styles.empty]}
        >
          {people.biography?.trim() || 'Aucune biographie disponible pour cette personnalité.'}
        </Text>

        <SectionHeader
          title="Animes"
          count={people['anime-staff']?.length ?? 0}
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        {people['anime-staff'] && people['anime-staff'].length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={people['anime-staff'].filter((staff) => !!staff.anime)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => item.anime ? (
              <AnimeCard
                isLoading={isLoading}
                anime={item.anime}
                staff={item}
                showCheckbox={false}
                onPress={() => item.anime ? router.navigate({
                  pathname: '/anime/[animeId]',
                  params: { animeId: item.anime.id },
                }) : undefined}
              />
            ) : null}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            style={{
              marginHorizontal: -16,
            }}
          />
        ) : (
          <Text style={styles.empty}>
            Aucun anime répertorié.
          </Text>
        )}

        <SectionHeader
          title="Mangas"
          count={people['manga-staff']?.length ?? 0}
          style={{
            marginBottom: 12,
            marginTop: 28,
          }}
        />

        {people['manga-staff'] && people['manga-staff'].length > 0 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={people['manga-staff'].filter((staff) => !!staff.manga)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => item.manga ? (
              <MangaCard
                isLoading={isLoading}
                manga={item.manga}
                staff={item}
                showCheckbox={false}
                onPress={() => item.manga ? router.navigate({
                  pathname: '/manga/[mangaId]',
                  params: { mangaId: item.manga.id },
                }) : undefined}
              />
            ) : null}
            ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            style={{
              marginHorizontal: -16,
            }}
          />
        ) : (
          <Text style={styles.empty}>
            Aucun manga répertorié.
          </Text>
        )}
      </ScrollView>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  portrait: {
    width: 150,
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    borderWidth: 2,
    marginBottom: 14,
    overflow: 'hidden',
  },
  name: {
    color: '#111827',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  infos: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginTop: 20,
  },
  info: {
    flexShrink: 1,
    gap: 3,
  },
  infoLabel: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  infoValue: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  biography: {
    color: '#374151',
    fontSize: 15,
    lineHeight: 22,
  },
  empty: {
    color: '#6B7280',
    fontSize: 14,
    fontStyle: 'italic',
  },
});