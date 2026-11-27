import { ComponentProps, useEffect, useState } from 'react';
import { useAuthContext } from '../../../contexts/AuthContext';
import { Episode } from '../../../models';
import { useAppDispatch, useAppSelector } from '../../../redux/store';
import notify from '../../../utils/notify';
import EpisodeScreen from '../EpisodeScreen';

export const useEpisode = ({
  episodeId,
}: ComponentProps<typeof EpisodeScreen>) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuthContext();
  const [isLoading, setIsLoading] = useState(true);

  const episode = useAppSelector((state) => {
    return Episode.redux.selectors.selectById(state, episodeId, {
      include: {
        anime: true,
        season: true,
        'episode-entry': isAuthenticated,
      },
    });
  });

  useEffect(() => {
    const prepare = async () => {
      const episode = await Episode.findById(episodeId)
        .include({
          anime: true,
          season: true,
          'episode-entry': isAuthenticated,
        });

      dispatch(Episode.redux.actions.setOne(episode));
    };

    setIsLoading(true);
    prepare()
      .catch((err) => notify.error('episode_load', err))
      .finally(() => setIsLoading(false));
  }, [episodeId]);

  return { isLoading, episode };
};