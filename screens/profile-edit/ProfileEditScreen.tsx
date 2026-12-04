import DateInput from '@/components/atoms/DateInput';
import ImageInput from '@/components/atoms/ImageInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import SelectInput from '@/components/atoms/SelectInput';
import TextInput from '@/components/atoms/TextInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { User } from '@/models';
import { IUser, UserGender } from '@/models/user.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProfileEdit } from './hooks/useProfileEdit';

export default function ProfileEditScreen() {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, user } = useProfileEdit();
  const [form, setForm] = useState<Partial<Object<IUser>> | undefined>(user?.toObject());
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setForm(user?.toObject());
  }, [user]);

  if (!user || !form) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    user.assign(form);

    if (!user.isModified()) {
      if (router.canGoBack()) {
        router.back();
      } else if (typeof window !== 'undefined') {
        window.history.back();
      } else {
        router.replace('/');
      }
      setIsUpdating(false);
      return;
    }


    await user.save();

    User.redux.sync(dispatch, user);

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
        title="Modifier le profil"
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsUpdating(true);

              save()
                .catch((err) => notify.error('profile_edit', err))
                .finally(() => setIsUpdating(false));
            },
          },
        ] : []}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap: 16,
          padding: 16,
        }}
      >
        <ImageInput
          label="Avatar"
          value={form.avatar}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            avatar: value,
          }))}
          autoHeight={false}
          inputStyle={{
            borderRadius: 999,
          }}
          imageStyle={{
            width: 104,
            aspectRatio: 1 / 1,
          }}
        />

        <TextInput
          label="Pseudo"
          required
          value={form.pseudo}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            pseudo: text,
          }))}
          placeholder="Votre pseudo"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TextInput
          label="Nom"
          value={form.name}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            name: text,
          }))}
          placeholder="Votre nom affiché"
          autoCapitalize="words"
        />

        <TextInput
          label="Bio"
          value={form.bio}
          onChangeText={(text) => setForm((prev) => ({
            ...prev,
            bio: text,
          }))}
          placeholder="Parlez un peu de vos animés et mangas préférés..."
          multiline
          maxLength={160}
        />

        <SelectInput
          label="Genre"
          items={UserGender.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.gender ?? undefined}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            gender: value,
          }))}
        />
        <DateInput
          label="Date de naissance"
          value={form.birthday}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            birthday: value,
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
        visible={isUpdating}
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