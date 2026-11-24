import { Volume } from '@/models';
import { useAppSelector } from '@/redux/store';
import VolumeScreen from '@/screens/volume/VolumeScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  mangaId: string;
  volumeId: string;
};

export default function MangaVolumePage() {
  const params = useLocalSearchParams<Params>();
  const volume = useAppSelector((state) => {
    return Volume.redux.selectors.selectById(state, params.volumeId, {
      include: {
        manga: true,
      },
    });
  });

  return (
    <>
      <Head>
        <title>{volume && volume.manga && `${volume.manga.title} - Tome ${volume.number} - Manga | MangaJap`}</title>
      </Head>

      <VolumeScreen mangaId={params.mangaId} volumeId={params.volumeId} />
    </>
  );
}
