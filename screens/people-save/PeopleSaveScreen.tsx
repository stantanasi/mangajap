import DateInput from '@/components/atoms/DateInput';
import ImageInput from '@/components/atoms/ImageInput';
import NumberInput from '@/components/atoms/NumberInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import TextInput from '@/components/atoms/TextInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { People } from '@/models';
import { IPeople } from '@/models/people.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePeopleSave } from './hooks/usePeopleSave';

type Props = {
  peopleId?: string;
};

export default function PeopleSaveScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, people } = usePeopleSave(props);
  const [form, setForm] = useState<Partial<Object<IPeople>> | undefined>(people?.toObject());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(people?.toObject());
  }, [people]);

  if (!people || !form) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    people.assign(form);

    await people.save();

    People.redux.sync(dispatch, people);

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
        title={people.isNew
          ? 'Ajouter une personnalité'
          : 'Modifier la personnalité'}
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsSaving(true);

              save()
                .catch((err) => notify.error('people_save', err))
                .finally(() => setIsSaving(false));
            }
          },
        ] : []}
      />

      <ScrollView
        contentContainerStyle={{
          paddingVertical: 16,
        }}
      >
        <ImageInput
          label="Portrait"
          value={form.portrait}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            portrait: value,
          }))}
          style={[styles.input, { marginTop: 0 }]}
          inputStyle={{
            width: 150,
            minHeight: 150 * 1 / 1,
          }}
        />

        <TextInput
          label="Nom *"
          value={form.name}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            name: text,
          }))}
          style={styles.input}
        />

        <TextInput
          label="Biographie"
          value={form.biography ?? ''}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            biography: text,
          }))}
          multiline
          style={styles.input}
        />

        <NumberInput
          label="Taille (cm)"
          value={form.height ?? 0}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            height: value,
          }))}
          style={styles.input}
        />

        <DateInput
          label="Date de naissance"
          value={form.birthday ?? undefined}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            birthday: value,
          }))}
          style={styles.input}
        />

        <DateInput
          label="Date de décès"
          value={form.deathday ?? undefined}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            deathday: value,
          }))}
          style={styles.input}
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
  input: {
    marginHorizontal: 16,
    marginTop: 16,
  },
});
