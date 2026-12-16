import initialVideos from "@/data/videos.json";
import { TrackerApp } from "@/components/TrackerApp";
import type { VideoItem } from "@/types/tracker";

export default function HomePage() {
  return <TrackerApp initialVideos={initialVideos as VideoItem[]} />;
}
