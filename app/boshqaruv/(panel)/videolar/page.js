import VideosClient from '../../../../components/admin/VideosClient';
import { getAllVideos } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export default function AdminVideosPage() {
  const videos = getAllVideos();
  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-kicker">Demo video</p>
          <h1>Videolar</h1>
          <p>Saytdagi demo pleyer shu yerdagi asosiy videoni ko&apos;rsatadi. Faylni sudrab tashlang yoki YouTube havolasini qo&apos;shing.</p>
        </div>
      </div>
      <VideosClient initialVideos={videos} />
    </>
  );
}
