'use client';

import { useEffect, useState } from 'react';
import { PlayIcon } from './PhoneIcon';

function youtubeThumb(id, hq = false) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${hq ? 'hqdefault' : 'maxresdefault'}.jpg`;
}

export default function DemoPlayer({ videos, regionLabel = 'ExaMock', labels = {} }) {
  const L = {
    watch: labels.watch || "Videoni ko'rish",
    tabs: labels.tabs || 'Demo videolar',
    unsupported: labels.unsupported || "Brauzeringiz videoni ko'rsata olmadi.",
    download: labels.download || 'Videoni yuklab olish',
  };
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState({});

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [videos]);

  if (!videos || videos.length === 0) return null;
  const video = videos[Math.min(index, videos.length - 1)];
  const isYt = video.source_type === 'youtube' && video.youtube_id;
  const hasPoster = Boolean(video.poster_url);
  const ytKey = `${video.id}-${Boolean(thumbFailed[video.id]) ? 'hq' : 'max'}`;
  const cover = hasPoster
    ? video.poster_url
    : isYt
      ? youtubeThumb(video.youtube_id, Boolean(thumbFailed[video.id]))
      : '/demo/poster.webp';

  const selectVideo = (i) => {
    setIndex(i);
    setPlaying(false);
  };

  return (
    <div className="demo-player">
      <div className={`player-frame${playing ? ' is-playing' : ''}`}>
        {!playing && (
          <button
            type="button"
            className="player-cover"
            onClick={() => setPlaying(true)}
            aria-label={`${L.watch}: ${video.title}`}
          >
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={ytKey}
                src={cover}
                alt=""
                className="player-poster"
                width="1280"
                height="720"
                loading="lazy"
                decoding="async"
                onError={() => {
                  if (isYt && !thumbFailed[video.id]) {
                    setThumbFailed((prev) => ({ ...prev, [video.id]: true }));
                  } else {
                    setThumbFailed((prev) => ({ ...prev, [video.id]: 'hidden' }));
                  }
                }}
                style={thumbFailed[video.id] === 'hidden' ? { display: 'none' } : undefined}
              />
            ) : (
              <span className="player-poster-fallback" aria-hidden="true" />
            )}
            <span className="player-shade" aria-hidden="true" />
            <span className="player-topline">
              <span className="player-label">{regionLabel}</span>
              {videos.length > 1 && (
                <span className="player-count">
                  {index + 1} / {videos.length}
                </span>
              )}
            </span>
            <span className="player-center">
              <span className="player-play">
                <PlayIcon size={28} />
              </span>
              <span className="player-cta-text">{L.watch}</span>
            </span>
            <span className="player-overlay-copy">
              <span className="player-title">{video.title}</span>
              {video.description && <span className="player-desc">{video.description}</span>}
            </span>
          </button>
        )}

        {playing && isYt && (
          <iframe
            className="player-embed"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtube_id)}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        )}

        {playing && !isYt && (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            className="player-video"
            controls
            autoPlay
            playsInline
            preload="auto"
            poster={video.poster_url || '/demo/poster.webp'}
            onEnded={() => setPlaying(false)}
          >
            <source src={video.file_url} type={video.mime || undefined} />
            {L.unsupported}{' '}
            <a href={video.file_url} download>
              {L.download}
            </a>
          </video>
        )}
      </div>

      {videos.length > 1 && (
        <div className="player-tabs" role="tablist" aria-label={L.tabs}>
          {videos.map((v, i) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`player-tab${i === index ? ' is-active' : ''}`}
              onClick={() => selectVideo(i)}
            >
              <span className="player-tab-icon">
                <PlayIcon size={13} />
              </span>
              <span className="player-tab-text">{v.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
