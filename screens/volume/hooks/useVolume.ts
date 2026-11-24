import { useAuthContext } from '@/contexts/AuthContext';
import { Volume } from '@/models';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import notify from '@/utils/notify';
import { ComponentProps, useEffect, useState } from 'react';
import VolumeScreen from '../VolumeScreen';

export const useVolume = ({
  volumeId,
}: ComponentProps<typeof VolumeScreen>) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuthContext();
  const [isLoading, setIsLoading] = useState(true);

  const volume = useAppSelector((state) => {
    return Volume.redux.selectors.selectById(state, volumeId, {
      include: {
        manga: true,
        chapters: {
          include: {
            'chapter-entry': isAuthenticated,
          },
        },
        'volume-entry': isAuthenticated,
      },
    });
  });

  useEffect(() => {
    const prepare = async () => {
      const volume = await Volume.findById(volumeId)
        .include({
          manga: true,
          chapters: {
            'chapter-entry': isAuthenticated,
          },
          'volume-entry': isAuthenticated,
        });

      dispatch(Volume.redux.actions.setOne(volume));
    };

    setIsLoading(true);
    prepare()
      .catch((err) => notify.error('volume_load', err))
      .finally(() => setIsLoading(false));
  }, [volumeId]);

  return { isLoading, volume };
};