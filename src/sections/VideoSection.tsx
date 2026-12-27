'use client';

import React, { useRef, useState, useEffect } from 'react';
import { SectionWrapper } from '@/src/layouts/SectionWrapper';
import { EditorialHeading } from '@/src/components/EditorialHeading';
import { ImageCard } from '@/src/components/ImageCard';
import { Article } from '@/src/data/articles';
import { DesignIcon } from '@/src/components/DesignIcon';
import { useEditorialQueue } from '@/src/components/EditorialQueue';
import { useImageFrame } from '@/src/components/ImagePositionScope';
import { ArticleCard } from '@/src/components/ArticleCard';
import type { HomeArticle } from '@/src/data/home';
import type { VideoFormat } from '@/src/data/imagePositions';
import { homeFilms } from '@/src/data/home';

export { homeFilms as defaultVideos, homeFilms as videos };

interface VideoCardItemProps {
  video: Article;
  index: number;
  playIcon: string;
  onSelectVideo?: (article: Article) => void;
  section: string;
  position: VideoFormat;
}

function VideoCardItem({ video, index, playIcon, onSelectVideo, section, position }: VideoCardItemProps) {
  const frame = useImageFrame(section, position);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isHoveredRef = useRef(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoSrc = video.videoUrl || `/videos/vid${(index % 3) + 1}.mp4`;

  useEffect(() => {
    const el = videoRef.current;
    return () => {
      if (el) {
        el.pause();
      }
    };
  }, []);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    setIsHovered(true);

    const el = videoRef.current;
    if (el) {
      el.muted = isMuted;
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!isHoveredRef.current) {
              el.pause();
              el.currentTime = 0;
            }
          })
          .catch((err) => {
            if (err.name === 'AbortError') return;
            // Fallback to muted playback if browser restricts audio autoplay
            if (!el.muted) {
              el.muted = true;
              setIsMuted(true);
              el.play().catch(() => {});
            }
          });
      }
    }
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);

    const el = videoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const el = videoRef.current;
    if (el) {
      const nextMuted = !el.muted;
      el.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  return (
    <div
      className="video-card group select-none cursor-pointer"
      style={frame ? { aspectRatio: frame.join(' / '), height: 'auto' } : undefined}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(event) => { if (!(event.target as Element).closest('button')) onSelectVideo?.(video); }}
      tabIndex={0}
      onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onSelectVideo?.(video); } }}
      role="region"
      aria-label={`Video: ${video.title}`}
    >
      {/* Background Poster Image */}
      <ImageCard
        src={video.thumbnail?.src || video.heroImage}
        alt={video.thumbnail?.alt || video.title}
        aspectRatio="auto"
        className="video-poster"
        useFrame={false}
      />

      {/* Video Element */}
      <video
        ref={videoRef}
        src={videoSrc}
        poster={video.thumbnail?.src || video.heroImage}
        playsInline
        loop
        muted={isMuted}
        preload="none"
        className={`video-media transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* When Active/Hovered: Top-Left Mute/Unmute Button & Bottom Caption */}
      {isHovered ? (
        <>
          <button
            type="button"
            className="video-mute"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <DesignIcon name="74b0f" />
            ) : (
              <svg
                width="21"
                height="17"
                viewBox="0 0 21 17"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ display: 'block' }}
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.0596 0.0913391C10.2788 0.182232 10.4662 0.336087 10.598 0.533449C10.7297 0.730812 10.8001 0.96282 10.8 1.20014V15.6001C10.7999 15.8374 10.7295 16.0694 10.5977 16.2667C10.4658 16.464 10.2784 16.6178 10.0592 16.7086C9.83994 16.7994 9.59871 16.8231 9.36596 16.7768C9.13322 16.7306 8.91942 16.6163 8.7516 16.4485L4.3032 12.0001H1.2C0.88174 12.0001 0.576515 11.8737 0.351472 11.6487C0.126428 11.4236 0 11.1184 0 10.8001V6.00014C0 5.68188 0.126428 5.37666 0.351472 5.15161C0.576515 4.92657 0.88174 4.80014 1.2 4.80014H4.3032L8.7516 0.351739C8.91941 0.18382 9.13326 0.0694489 9.36609 0.0230965C9.59892 -0.0232559 9.84027 0.000493303 10.0596 0.0913391Z"
                  fill="#F0F5FA"
                />
                <path
                  d="M13.8 5C15.2 6.2 15.2 10.6 13.8 11.8"
                  stroke="#F0F5FA"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <path
                  d="M16.8 2.5C19.2 4.5 19.2 12.3 16.8 14.3"
                  stroke="#F0F5FA"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
          <div className="video-caption">
            <span>● {video.kicker || 'STYLE'}</span>
            <span>{video.title}</span>
          </div>
        </>
      ) : (
        /* When Inactive/Not Hovered: Center Play Button */
        <span className="video-play">
          <DesignIcon name={playIcon} />
        </span>
      )}
    </div>
  );
}

export function VideoSection({
  onSelectVideo,
  onSelectArticle,
  articles = homeFilms,
  previousIcon = 'd6f38',
  nextIcon = 'a3a7a',
  playIcon = 'b615f',
  useHomepagePlacement = true,
  section = 'video',
  position = 'content',
}: {
  onSelectVideo?: (article: Article) => void;
  onSelectArticle?: (article: Article) => void;
  articles?: Article[];
  previousIcon?: string;
  nextIcon?: string;
  playIcon?: string;
  useHomepagePlacement?: boolean;
  section?: string;
  position?: VideoFormat;
}) {
  const track = useRef<HTMLDivElement>(null);
  const queue = useEditorialQueue(section, position, articles as HomeArticle[], useHomepagePlacement ? 'Video spotlight' : undefined);
  const activeVideos = queue.filter(article => article.videoUrl);
  const legacyStories = onSelectArticle ? queue.filter(article => !article.videoUrl) : [];
  const move = (direction: number) =>
    track.current?.scrollBy({
      left: direction * (track.current.clientWidth * 0.38),
      behavior: 'smooth',
    });

  return (
    <SectionWrapper id={section} className="editorial-section video-section">
      <EditorialHeading
        controls={
          <div className="video-controls">
            <button aria-label="Previous videos" onClick={() => move(-1)}>
              <DesignIcon name={previousIcon} />
            </button>
            <button aria-label="Next videos" onClick={() => move(1)}>
              <DesignIcon name={nextIcon} />
            </button>
          </div>
        }
      >
        Latest Videos
      </EditorialHeading>
      <div className="video-track no-scrollbar" ref={track}>
        {activeVideos.map((video, index) => (
          <VideoCardItem
            key={video.id}
            video={video}
            index={index}
            playIcon={playIcon}
            onSelectVideo={onSelectVideo}
            section={section}
            position={position}
          />
        ))}
      </div>
      {legacyStories.length > 0 && <div className="editorial-three">{legacyStories.map(article => <ArticleCard key={article.id} article={article} editorial onClick={onSelectArticle} />)}</div>}
    </SectionWrapper>
  );
}
