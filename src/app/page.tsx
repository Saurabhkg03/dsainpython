import initialVideos from "@/data/videos.json";
import notesIndex from "@/data/notes-index.json";
import { TrackerApp } from "@/components/TrackerApp";
import type { VideoItem, VideoStudyNoteMeta } from "@/types/tracker";

export default function HomePage() {
  return (
    <TrackerApp
      initialVideos={initialVideos as VideoItem[]}
      notesIndex={notesIndex as VideoStudyNoteMeta[]}
    />
  );
}
