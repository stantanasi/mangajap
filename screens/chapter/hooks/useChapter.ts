import { useAuthContext } from '@/contexts/AuthContext';
import { Chapter } from '@/models';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import notify from '@/utils/notify';
import { ComponentProps, useEffect, useState } from 'react';
import ChapterScreen from '../ChapterScreen';

export const useChapter = ({
  chapterId,
}: ComponentProps<typeof ChapterScreen>) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAuthContext();
  const [isLoading, setIsLoading] = useState(true);

  const chapter = useAppSelector((state) => {
    return Chapter.redux.selectors.selectById(state, chapterId, {
      include: {
        manga: true,
        volume: true,
        'chapter-entry': isAuthenticated,
      },
    });
  });

  useEffect(() => {
    const prepare = async () => {
      const chapter = await Chapter.findById(chapterId)
        .include({
          manga: true,
          volume: true,
          'chapter-entry': isAuthenticated,
        });

      dispatch(Chapter.redux.actions.setOne(chapter));
    };

    setIsLoading(true);
    prepare()
      .catch((err) => notify.error('chapter_load', err))
      .finally(() => setIsLoading(false));
  }, [chapterId]);

  return { isLoading, chapter };
};