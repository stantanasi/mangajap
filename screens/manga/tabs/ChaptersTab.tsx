import ChapterCard from '@/components/molecules/ChapterCard';
import ExpandableFloatingActionButton from '@/components/molecules/ExpandableFloatingActionButton';
import VolumeCard from '@/components/molecules/VolumeCard';
import Tabs from '@/components/organisms/Tabs';
import { useAppContext } from '@/contexts/AppContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { Chapter, Manga, Volume } from '@/models';
import ChapterModal from '@/screens/manga/modals/ChapterModal';
import MarkPreviousAsReadModal from '@/screens/manga/modals/MarkPreviousAsReadModal';
import VolumeModal from '@/screens/manga/modals/VolumeModal';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type Props = {
  isLoading: boolean;
  manga: Manga;
  style?: StyleProp<ViewStyle>;
};

export default function ChaptersTab({ isLoading, manga, style }: Props) {
  const { isOffline } = useAppContext();
  const { user } = useAuthContext();
  const [expandedVolumes, setExpandedVolumes] = useState<{ [volumeId: string]: boolean; }>({});
  const [updating, setUpdating] = useState<{ [id: string]: boolean; }>({});
  const [selectedVolumeId, setSelectedVolumeId] = useState<string>();
  const [selectedChapterId, setSelectedChapterId] = useState<string>();
  const [previousUnread, setPreviousUnread] = useState<(Volume | Chapter)[]>();

  const sections = useMemo(() => {
    return [
      ...manga.volumes?.map((volume) => ({
        volume: volume,
        data: volume.chapters ?? [],
      })) ?? [],
      {
        volume: null,
        data: manga.chapters?.filter((chapter) => !manga.volumes?.some((v) => v.chapters?.some((c) => c.id === chapter.id))) ?? [],
      },
    ];
  }, [manga.volumes, manga.chapters]);

  const findPreviousVolumesChapters = (item: Volume | Chapter): (Volume | Chapter)[] => {
    const previous: (Volume | Chapter)[] = [];

    for (const section of sections) {
      if (section.volume && section.volume.id === item.id) {
        return previous;
      }

      for (const chapter of section.data) {
        if (chapter.id === item.id) {
          return previous;
        }
        previous.push(chapter);
      }

      if (section.volume) {
        previous.push(section.volume);
      }
    }

    return previous;
  };

  return (
    <View style={[styles.container, style]}>
      <Tabs.SectionList
        sections={sections.map((section) => {
          if (section.volume) {
            return {
              ...section,
              data: expandedVolumes[section.volume.id] ? section.data : [],
            };
          }
          return section;
        })}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { volume } }) => !volume ? null : (
          <VolumeCard
            isLoading={isLoading}
            volume={volume}
            onReadChange={(value) => {
              if (!value) return;

              const previousUnread = findPreviousVolumesChapters(volume)
                .filter((value) => value instanceof Volume
                  ? !value['volume-entry']
                  : !value['chapter-entry']
                );

              if (previousUnread.length > 0) {
                setPreviousUnread(previousUnread);
              }
            }}
            updating={updating[volume.id]}
            onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [volume.id]: value }))}
            onChapterUpdatingChange={(id, value) => setUpdating((prev) => ({ ...prev, [id]: value }))}
            expanded={expandedVolumes[volume.id]}
            onExpandedChange={() => setExpandedVolumes((prev) => ({ ...prev, [volume.id]: !prev[volume.id] }))}
            onPress={() => router.navigate({
              pathname: '/manga/[mangaId]/volume/[volumeId]',
              params: { mangaId: manga.id, volumeId: volume.id },
            })}
            style={{
              marginTop: 5,
              marginHorizontal: 16,
            }}
          />
        )}
        renderSectionFooter={() => <View style={{ height: 5 }} />}
        renderItem={({ item, section: { volume } }) => (
          <ChapterCard
            isLoading={isLoading}
            chapter={item}
            onReadChange={(value) => {
              if (!value) return;

              const previousUnread = findPreviousVolumesChapters(item)
                .filter((value) => value instanceof Volume
                  ? !value['volume-entry']
                  : !value['chapter-entry']
                );

              if (previousUnread.length > 0) {
                setPreviousUnread(previousUnread);
              }
            }}
            updating={updating[item.id]}
            onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [item.id]: value }))}
            onPress={() => setSelectedChapterId(item.id)}
            style={{
              marginHorizontal: 16,
            }}
          />
        )}
        SectionSeparatorComponent={() => <View style={{ height: 10 }} />}
        ItemSeparatorComponent={() => <View style={{ height: 6 }} />}
        removeClippedSubviews
        contentContainerStyle={{
          paddingVertical: 11,
        }}
      />

      {!isOffline && !isLoading && user ? (
        <ExpandableFloatingActionButton
          icon="add"
          menuItems={[
            {
              icon: 'library-add',
              label: 'Tome',
              onPress: () => router.navigate({
                pathname: '/manga/[mangaId]/volume/create',
                params: { mangaId: manga.id },
              }),
            },
            {
              icon: 'library-add',
              label: 'Chapitre',
              onPress: () => router.navigate({
                pathname: '/manga/[mangaId]/chapter/create',
                params: { mangaId: manga.id },
              }),
            },
          ]}
        />
      ) : null}

      <VolumeModal
        isLoading={isLoading}
        volume={manga.volumes?.find((volume) => volume.id === selectedVolumeId)}
        manga={manga}
        onReadChange={(value) => {
          if (!value) return;

          const selectedVolume = manga.volumes?.find((volume) => volume.id === selectedVolumeId);
          if (!selectedVolume) return;

          const previousUnread = findPreviousVolumesChapters(selectedVolume)
            .filter((value) => value instanceof Volume
              ? !value['volume-entry']
              : !value['chapter-entry']
            );

          if (previousUnread.length > 0) {
            setPreviousUnread(previousUnread);
          }
        }}
        updating={selectedVolumeId ? updating[selectedVolumeId] : false}
        onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [selectedVolumeId ?? '']: value }))}
        onChapterUpdatingChange={(id, value) => setUpdating((prev) => ({ ...prev, [id]: value }))}
        onRequestClose={() => setSelectedVolumeId(undefined)}
        visible={!!selectedVolumeId}
      />

      <ChapterModal
        isLoading={isLoading}
        chapter={(() => {
          for (const volume of manga.volumes ?? []) {
            for (const chapter of volume.chapters ?? []) {
              if (chapter.id === selectedChapterId) {
                return chapter.copy({ volume: volume });
              }
            }
          }

          return manga.chapters?.find((chapter) => chapter.id === selectedChapterId);
        })()}
        manga={manga}
        onReadChange={(value) => {
          if (!value) return;

          const selectedChapter = manga.chapters?.find((chapter) => chapter.id === selectedChapterId);
          if (!selectedChapter) return;

          const previousUnread = findPreviousVolumesChapters(selectedChapter)
            .filter((value) => value instanceof Volume
              ? !value['volume-entry']
              : !value['chapter-entry']
            );

          if (previousUnread.length > 0) {
            setPreviousUnread(previousUnread);
          }
        }}
        updating={selectedChapterId ? updating[selectedChapterId] : false}
        onUpdatingChange={(value) => setUpdating((prev) => ({ ...prev, [selectedChapterId ?? '']: value }))}
        onRequestClose={() => setSelectedChapterId(undefined)}
        visible={!!selectedChapterId}
      />

      <MarkPreviousAsReadModal
        previousUnread={previousUnread ?? []}
        onUpdatingChange={(updating) => setUpdating((prev) => ({ ...prev, ...updating }))}
        onRequestClose={() => setPreviousUnread(undefined)}
        visible={!!previousUnread}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
