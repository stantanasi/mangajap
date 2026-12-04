import ImageInput from '@/components/atoms/ImageInput';
import MultiSelectInput from '@/components/atoms/MultiSelectInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import SectionHeader from '@/components/atoms/SectionHeader';
import SelectInput from '@/components/atoms/SelectInput';
import TextInput from '@/components/atoms/TextInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { Anime } from '@/models';
import { AnimeStatus, AnimeType, IAnime } from '@/models/anime.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAnimeSave } from './hooks/useAnimeSave';

type Props = {
  animeId?: string;
};

export default function AnimeSaveScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, anime, genres, themes } = useAnimeSave(props);
  const [form, setForm] = useState<Partial<Object<IAnime>> | undefined>(anime?.toObject());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(anime?.toObject());
  }, [anime]);

  if (!anime || !form || !genres || !themes) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    anime.assign(form);

    await anime.save();

    Anime.redux.sync(dispatch, anime);

    if (router.canGoBack()) {
      router.back();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title={anime.isNew
          ? 'Ajouter un animé'
          : 'Modifier l\'animé'}
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsSaving(true);

              save()
                .catch((err) => notify.error('anime_save', err))
                .finally(() => setIsSaving(false));
            }
          },
        ] : []}
      />

      <ScrollView
        contentContainerStyle={{
          gap: 16,
          padding: 16,
        }}
      >
        <ImageInput
          label="Poster"
          value={form.poster}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            poster: value,
          }))}
          imageStyle={{
            width: 150,
            aspectRatio: 2 / 3,
          }}
        />

        <TextInput
          label="Titre"
          required
          value={form.title}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            title: text,
          }))}
        />

        <TextInput
          label="Synopsis"
          required
          value={form.overview}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            overview: text,
          }))}
          multiline
        />

        <SelectInput
          label="Type d'animé"
          required
          items={AnimeType.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.animeType}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            animeType: value,
          }))}
        />

        <SelectInput
          label="Status"
          required
          items={AnimeStatus.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.status}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            status: value,
            inProduction: value !== 'finished',
          }))}
        />

        <MultiSelectInput
          label="Genres"
          items={genres.map((genre) => ({
            value: genre.id,
            label: genre.name,
          }))}
          selectedValues={form.genres?.map((genre) => genre.id) ?? []}
          onValuesChange={(values) => setForm((prev) => ({
            ...prev,
            genres: genres.filter((genre) => values.includes(genre.id)),
          }))}
        />

        <MultiSelectInput
          label="Thèmes"
          items={themes.map((theme) => ({
            value: theme.id,
            label: theme.name,
          }))}
          selectedValues={form.themes?.map((theme) => theme.id) ?? []}
          onValuesChange={(values) => setForm((prev) => ({
            ...prev,
            themes: themes.filter((theme) => values.includes(theme.id)),
          }))}
        />

        <SectionHeader
          title="Identifiants externes"
          style={{
            marginTop: 8,
          }}
        />

        <TextInput
          label="TheMovieDB"
          value={form.links?.['themoviedb']}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            links: {
              ...prev?.links,
              themoviedb: text,
            },
          }))}
        />
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={() => {
          if (router.canGoBack()) {
            router.back();
          } else if (typeof window !== 'undefined') {
            window.history.back();
          } else {
            router.replace('/');
          }
        }}
        transparent
        visible={isSaving}
      >
        <Pressable
          style={{
            alignItems: 'center',
            backgroundColor: '#00000052',
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <ActivityIndicator
            animating
            color="#fff"
            size="large"
          />
        </Pressable>
      </Modal>

      <RefreshControl refreshing={isLoading} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
