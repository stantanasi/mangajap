import ImageInput from '@/components/atoms/ImageInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import SelectInput from '@/components/atoms/SelectInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { Franchise } from '@/models';
import { FranchiseRole, IFranchise } from '@/models/franchise.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFranchiseSave } from './hooks/useFranchiseSave';
import SelectDestinationModal from './modals/SelectDestinationModal';

type Props = {
  animeId?: string;
  mangaId?: string;
  franchiseId?: string;
};

export default function FranchiseSaveScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, franchise } = useFranchiseSave(props);
  const [form, setForm] = useState<Partial<Object<IFranchise>> | undefined>(franchise?.toObject());
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(franchise?.toObject());
  }, [franchise]);

  if (!franchise || !form) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    franchise.assign(form);

    await franchise.save();

    Franchise.redux.sync(dispatch, franchise);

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
        title={franchise.isNew
          ? 'Ajouter une franchise'
          : 'Modifier la franchise'}
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsSaving(true);

              save()
                .catch((err) => notify.error('franchise_save', err))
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
          label="Destination"
          required
          value={form.destination?.poster}
          placeholder='Sélectionner une destination'
          onPress={() => setIsModalVisible(true)}
          imageStyle={{
            width: 150,
            aspectRatio: 2 / 3,
          }}
        />

        <SelectInput
          label="Role"
          required
          items={FranchiseRole.entries().map(([key, value]) => ({
            value: key,
            label: value,
          }))}
          selectedValue={form.role}
          onValueChange={(value) => setForm((prev) => ({
            ...prev,
            role: value,
          }))}
        />
      </ScrollView>

      <SelectDestinationModal
        onSelect={(destination) => {
          setForm((prev) => ({
            ...prev,
            destination: destination,
          }));
          setIsModalVisible(false);
        }}
        onRequestClose={() => setIsModalVisible(false)}
        visible={isModalVisible}
      />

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
