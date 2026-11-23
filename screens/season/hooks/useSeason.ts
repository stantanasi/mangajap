import { useAuthContext } from '@/contexts/AuthContext';
import { Season } from '@/models';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import notify from '@/utils/notify';
import { ComponentProps, useEffect, useState } from 'react';
import SeasonScreen from '../SeasonScreen';

export const useSeason = ({
  seasonId,
}: ComponentProps<typeof SeasonScreen>) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuthContext();
  const [isLoading, setIsLoading] = useState(true);

  const season = useAppSelector((state) => {
    return Season.redux.selectors.selectById(state, seasonId, {
      include: {
        anime: true,
        episodes: {
          include: {
            'episode-entry': isAuthenticated,
          }
        },
      },
    });
  });

  useEffect(() => {
    const prepare = async () => {
      const season = await Season.findById(seasonId)
        .include({
          anime: true,
          episodes: {
            'episode-entry': isAuthenticated,
          },
        });

      dispatch(Season.redux.actions.setOne(season));
    };

    setIsLoading(true);
    prepare()
      .catch((err) => notify.error('season_load', err))
      .finally(() => setIsLoading(false));
  }, [seasonId]);

  return { isLoading, season };
};