import ImageInput from '@/components/atoms/ImageInput';
import MultiSelectInput from '@/components/atoms/MultiSelectInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import SectionHeader from '@/components/atoms/SectionHeader';
import SelectInput from '@/components/atoms/SelectInput';
import TextInput from '@/components/atoms/TextInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { Manga } from '@/models';
import { IManga, MangaStatus, MangaType } from '@/models/manga.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMangaSave } from './hooks/useMangaSave';

type Props = {
  mangaId?: string;
};

export default function MangaSaveScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, manga, genres, themes } = useMangaSave(props);
  const [form, setForm] = useState<Partial<Object<IManga>> | undefined>(manga?.toObject());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(manga?.toObject());
  }, [manga]);

  if (!manga || !form || !genres || !themes) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    manga.assign(form);

    await manga.save();

    Manga.redux.sync(dispatch, manga);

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
        title={manga.isNew
          ? 'Ajouter un manga'
          : 'Modifier le manga'}
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsSaving(true);

              save()
                .catch((err) => notify.error('manga_save', err))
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
          label="Type de manga"
          required
          items={MangaType.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.mangaType}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            mangaType: value,
          }))}
        />

        <SelectInput
          label="Status"
          required
          items={MangaStatus.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.status}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            status: value,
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
          label="Mangadex"
          value={form.links?.['mangadex']}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            links: {
              ...prev?.links,
              mangadex: text,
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
