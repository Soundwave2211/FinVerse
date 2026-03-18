import { useLocalSearchParams } from "expo-router";
import { ChapterScreen } from "@/components/chapter-screen";

export default function ChapterById() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chapterId = Number(id);

  return <ChapterScreen chapterId={Number.isFinite(chapterId) ? chapterId : -1} />;
}
