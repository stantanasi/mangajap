import Button from '@/components/atoms/Button';
import Divider from '@/components/atoms/Divider';
import Image from '@/components/atoms/Image';
import SectionHeader from '@/components/atoms/SectionHeader';
import AnimeCard from '@/components/molecules/AnimeCard';
import MangaCard from '@/components/molecules/MangaCard';
import PeopleCard from '@/components/molecules/PeopleCard';
import Tabs from '@/components/organisms/Tabs';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Anime, Manga, MangaEntry, User } from '@/models';
import { MangaType } from '@/models/manga.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = {
  isLoading: boolean;
  manga: Manga;
  style?: StyleProp<ViewStyle>;
};

export default function AboutTab({
  isLoading,
  manga,
  style,
}: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isAuthenticated, user } = useAuthContext();
  const [staffEditable, setStaffEditable] = useState(false);
  const [franchisesEditable, setFranchisesEditable] = useState(false);
  const [isSavingMangaEntry, setIsSavingMangaEntry] = useState(false);
  const [isSavingRating, setIsSavingRating] = useState(false);

  const updateMangaEntry = async (add: boolean) => {
    if (!user) return;

    if (manga['manga-entry']) {
      manga['manga-entry'].isAdd = add;
      await manga['manga-entry'].save();

      MangaEntry.redux.sync(dispatch, manga['manga-entry'], {
        user: new User({ id: user.id }),
        manga: manga,
      });
    } else if (add) {
      const mangaEntry = new MangaEntry({
        isAdd: true,
        user: new User({ id: user.id }),
        manga: manga,
      });
      await mangaEntry.save();

      MangaEntry.redux.sync(dispatch, mangaEntry, {
        user: new User({ id: user.id }),
        manga: manga,
      });
    }
  };

  const updateRating = async (rating: number) => {
    if (!user || !manga['manga-entry']) return;

    manga['manga-entry'].rating = rating;
    await manga['manga-entry'].save();

    MangaEntry.redux.sync(dispatch, manga['manga-entry'], {
      user: new User({ id: user.id }),
      manga: manga,
    });
  };

  return (
    <Tabs.ScrollView
      contentContainerStyle={{
        padding: 16,
      }}
      style={[styles.container, style]}
    >
      <Image
        source={{ uri: manga.poster ?? undefined }}
        autoHeight
        style={styles.poster}
      />

      <Text style={styles.title}>
        {manga.title}
      </Text>

      <Text style={styles.infos}>
        {[
          manga.startDate
            ? manga.endDate && manga.startDate.getUTCFullYear() !== manga.endDate.getUTCFullYear()
              ? `${manga.startDate.getUTCFullYear()} - ${manga.endDate.getUTCFullYear()}`
              : manga.startDate.getUTCFullYear()
            : null,
          MangaType[manga.mangaType],
        ].filter((value) => !!value).join(' · ')}
      </Text>

      {manga.rating ? (
        <View style={styles.rating}>
          <MaterialIcons
            name="star"
            size={18}
            color="#F59E0B"
          />
          <Text style={styles.score}>
            {manga.rating.toFixed(1)}
            <Text style={styles.scoreMax}>
              /5
            </Text>
          </Text>
        </View>
      ) : null}

      {manga.genres && manga.genres.length > 0 ? (
        <View style={styles.genres}>
          {manga.genres.map((genre) => (
            <Text key={genre.id} style={styles.genre}>
              {genre.name}
            </Text>
          ))}
        </View>
      ) : null}

      {isAuthenticated ? (
        <Button
          title={manga['manga-entry']?.isAdd ? 'Dans ma liste' : 'Ajouter à ma liste'}
          variant={manga['manga-entry']?.isAdd ? 'primary' : 'secondary'}
          loading={isSavingMangaEntry}
          disabled={isOffline || isLoading || isSavingMangaEntry}
          onPress={() => {
            setIsSavingMangaEntry(true);

            updateMangaEntry(!manga['manga-entry']?.isAdd)
              .catch((err) => notify.error('manga_entry_update', err))
              .finally(() => setIsSavingMangaEntry(false));
          }}
          style={{
            alignSelf: 'center',
            marginTop: 20,
          }}
        />
      ) : null}

      {isAuthenticated && manga['manga-entry'] ? (
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= (manga['manga-entry']?.rating ?? 0);

            return (
              <MaterialIcons
                key={star}
                name={isFilled ? 'star' : 'star-border'}
                size={28}
                color={isFilled ? '#F59E0B' : '#D1D5DB'}
                disabled={isOffline || isLoading || isSavingRating}
                onPress={() => {
                  if (star === manga['manga-entry']?.rating) return;

                  setIsSavingRating(true);

                  updateRating(star)
                    .catch((err) => notify.error('manga_entry_update', err))
                    .finally(() => setIsSavingRating(false));
                }}
                style={[(isOffline || isLoading || isSavingRating) && { opacity: 0.5 }]}
              />
            );
          })}
        </View>
      ) : null}

      <SectionHeader
        title="Synopsis"
        style={{
          marginBottom: 8,
          marginTop: 24,
        }}
      />

      <Text style={[styles.overview, !manga.overview && styles.empty]}>
        {manga.overview || 'Aucun synopsis disponible.'}
      </Text>

      {manga.themes && manga.themes.length > 0 ? (
        <View style={styles.themes}>
          {manga.themes.map((theme) => (
            <Text key={theme.id} style={styles.theme}>
              {theme.name}
            </Text>
          ))}
        </View>
      ) : null}

      <Divider style={{ marginTop: 24 }} />

      <SectionHeader
        title="Staff"
        actions={isAuthenticated ? [
          {
            icon: !staffEditable ? 'edit' : 'check',
            active: staffEditable,
            onPress: () => setStaffEditable((prev) => !prev),
          },
        ] : []}
        style={{
          marginBottom: 12,
          marginTop: 24,
        }}
      />

      {(manga.staff && manga.staff.length > 0) || staffEditable ? (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={manga.staff}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PeopleCard
              people={item.people!}
              staff={item}
              editable={staffEditable}
              onPress={() => {
                if (!staffEditable) {
                  if (!item.people) return;
                  router.navigate({
                    pathname: '/people/[peopleId]',
                    params: { peopleId: item.people.id },
                  });
                } else {
                  router.navigate({
                    pathname: '/manga/[mangaId]/staff/[staffId]/edit',
                    params: { mangaId: manga.id, staffId: item.id },
                  });
                }
              }}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          ListFooterComponent={() => staffEditable ? (
            <Pressable
              onPress={() => router.navigate({
                pathname: '/manga/[mangaId]/staff/create',
                params: { mangaId: manga.id },
              })}
              style={{
                width: 110,
                alignItems: 'center',
                aspectRatio: 1 / 1,
                backgroundColor: '#F9FAFB',
                borderColor: '#D1D5DB',
                borderRadius: 999,
                borderStyle: 'dashed',
                borderWidth: 1.5,
                justifyContent: 'center',
                marginLeft: (manga.staff?.length ?? 0) > 0 ? 10 : 0,
              }}
            >
              <MaterialIcons
                name="add"
                color="#6B7280"
                size={26}
              />
            </Pressable>
          ) : null}
          contentContainerStyle={{
            paddingHorizontal: 16,
          }}
          style={{
            marginHorizontal: -16,
          }}
        />
      ) : (
        <Text style={styles.empty}>
          Aucun staff répertorié pour ce manga.
        </Text>
      )}

      <Divider style={{ marginTop: 24 }} />

      <SectionHeader
        title="De la même franchise"
        actions={isAuthenticated ? [
          {
            icon: !franchisesEditable ? 'edit' : 'check',
            active: franchisesEditable,
            onPress: () => setFranchisesEditable((prev) => !prev),
          },
        ] : []}
        style={{
          marginBottom: 12,
          marginTop: 24,
        }}
      />

      {(manga.franchises && manga.franchises.length > 0) || franchisesEditable ? (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={manga.franchises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => item.destination instanceof Anime ? (
            <AnimeCard
              isLoading={isLoading}
              anime={item.destination}
              franchise={item}
              editable={franchisesEditable}
              onPress={() => {
                if (!franchisesEditable) {
                  if (!item.destination) return;
                  router.navigate({
                    pathname: '/anime/[animeId]',
                    params: { animeId: item.destination.id },
                  });
                } else {
                  router.navigate({
                    pathname: '/manga/[mangaId]/franchise/[franchiseId]/edit',
                    params: { mangaId: manga.id, franchiseId: item.id },
                  });
                }
              }}
              showCheckbox={false}
            />
          ) : item.destination instanceof Manga ? (
            <MangaCard
              isLoading={isLoading}
              manga={item.destination}
              franchise={item}
              editable={franchisesEditable}
              onPress={() => {
                if (!franchisesEditable) {
                  if (!item.destination) return;
                  router.navigate({
                    pathname: '/manga/[mangaId]',
                    params: { mangaId: item.destination.id },
                  });
                } else {
                  router.navigate({
                    pathname: '/manga/[mangaId]/franchise/[franchiseId]/edit',
                    params: { mangaId: manga.id, franchiseId: item.id },
                  });
                }
              }}
              showCheckbox={false}
            />
          ) : null}
          ItemSeparatorComponent={() => <View style={{ width: 10 }} />}
          ListFooterComponent={() => franchisesEditable ? (
            <Pressable
              onPress={() => router.navigate({
                pathname: '/manga/[mangaId]/franchise/create',
                params: { mangaId: manga.id },
              })}
              style={{
                width: 130,
                alignItems: 'center',
                aspectRatio: 2 / 3,
                backgroundColor: '#F9FAFB',
                borderColor: '#D1D5DB',
                borderRadius: 14,
                borderStyle: 'dashed',
                borderWidth: 1.5,
                justifyContent: 'center',
                marginLeft: (manga.franchises?.length ?? 0) > 0 ? 10 : 0,
              }}
            >
              <MaterialIcons
                name="add"
                color="#6B7280"
                size={26}
              />
            </Pressable>
          ) : null}
          contentContainerStyle={{
            paddingHorizontal: 16,
          }}
          style={{
            marginHorizontal: -16,
          }}
        />
      ) : (
        <Text style={styles.empty}>
          Aucune franchise répertoriée pour ce manga.
        </Text>
      )}
    </Tabs.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  poster: {
    width: 210,
    alignSelf: 'center',
    borderColor: '#E5E7EB',
    borderRadius: 14,
    borderWidth: 1,
  },
  title: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 18,
    textAlign: 'center',
  },
  infos: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
  },
  rating: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  score: {
    fontWeight: '700',
  },
  scoreMax: {
    color: '#6B7280',
    fontWeight: '400',
  },
  genres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
    marginTop: 14,
  },
  genre: {
    backgroundColor: '#dcdcdd',
    borderRadius: 999,
    color: '#374151',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stars: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
  },
  overview: {
    color: '#374151',
    fontSize: 14,
    lineHeight: 22,
  },
  themes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  theme: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderRadius: 999,
    borderWidth: 1,
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  empty: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});