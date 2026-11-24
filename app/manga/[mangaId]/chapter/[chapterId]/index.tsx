import { Chapter } from '@/models';
import { useAppSelector } from '@/redux/store';
import ChapterScreen from '@/screens/chapter/ChapterScreen';
import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';

type Params = {
  mangaId: string;
  chapterId: string;
};

export default function MangaChapterUpdatePage() {
  const params = useLocalSearchParams<Params>();
  const chapter = useAppSelector((state) => {
    return Chapter.redux.selectors.selectById(state, params.chapterId, {
      include: {
        manga: true,
      },
    });
  });

  return (
    <>
      <Head>
        <title>{chapter && chapter.manga && `${chapter.manga.title} - Chapitre ${chapter.number} - Manga | MangaJap`}</title>
      </Head>

      <ChapterScreen mangaId={params.mangaId} chapterId={params.chapterId} />
    </>
  );
}
