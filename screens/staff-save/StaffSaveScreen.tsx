import ImageInput from '@/components/atoms/ImageInput';
import RefreshControl from '@/components/atoms/RefreshControl';
import SelectInput from '@/components/atoms/SelectInput';
import Header from '@/components/molecules/Header';
import LoadingScreen from '@/components/organisms/LoadingScreen';
import { useAppContext } from '@/contexts/AppContext';
import { Staff } from '@/models';
import { IStaff, StaffRole } from '@/models/staff.model';
import { useAppDispatch } from '@/redux/store';
import notify from '@/utils/notify';
import { Object } from '@stantanasi/jsonapi-client';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStaffSave } from './hooks/useStaffSave';
import SelectPeopleModal from './modals/SelectPeopleModal';

type Props = {
  animeId?: string;
  mangaId?: string;
  staffId?: string;
};

export default function StaffSaveScreen(props: Props) {
  const dispatch = useAppDispatch();
  const { isOffline } = useAppContext();
  const { isLoading, staff } = useStaffSave(props);
  const [form, setForm] = useState<Partial<Object<IStaff>> | undefined>(staff?.toObject());
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(staff?.toObject());
  }, [staff]);

  if (!staff || !form) {
    return (
      <LoadingScreen style={styles.container} />
    );
  }

  const save = async () => {
    const prev = staff.toJSON();

    staff.assign(form);

    await staff.save();

    Staff.redux.sync(dispatch, staff, prev);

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
        title={staff.isNew
          ? 'Ajouter un staff'
          : 'Modifier le staff'}
        menuItems={!isOffline && !isLoading ? [
          {
            icon: 'save',
            onPress: () => {
              setIsSaving(true);

              save()
                .catch((err) => notify.error('staff_save', err))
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
          label="Personnalité"
          required
          value={form.people?.portrait}
          placeholder='Sélectionner une personnalité'
          onPress={() => setIsModalVisible(true)}
          imageStyle={{
            width: 100,
            aspectRatio: 1 / 1,
          }}
        />

        <SelectInput
          label="Role"
          required
          items={StaffRole.entries().map(([key, value]) => ({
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

      <SelectPeopleModal
        onSelect={(people) => {
          setForm((prev) => ({
            ...prev,
            people: people,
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
