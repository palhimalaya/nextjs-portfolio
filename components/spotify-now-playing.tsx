'use client';

import { useQuery } from '@tanstack/react-query';
import { Music, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SpotifyNowPlaying {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
  progress?: number;
  duration?: number;
}

export function SpotifyNowPlaying() {
  const [isHovered, setIsHovered] = useState(false);
  const [localProgress, setLocalProgress] = useState(0);
  const widgetRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery<SpotifyNowPlaying>({
    queryKey: ['spotify-now-playing'],
    queryFn: async () => {
      const response = await fetch('/api/spotify/now-playing');
      if (!response.ok) throw new Error('Failed to fetch now playing');
      return response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    refetchOnWindowFocus: true,
  });

  // Update local progress smoothly
  useEffect(() => {
    if (!data?.isPlaying || !data.progress || !data.duration) return;

    setLocalProgress((data.progress / data.duration) * 100);

    const duration = data.duration;
    const interval = setInterval(() => {
      setLocalProgress((prev) => {
        const increment = (100 / duration) * 1000; // Increment per second
        const newProgress = prev + increment;
        return newProgress >= 100 ? 100 : newProgress;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [data?.progress, data?.duration, data?.isPlaying]);

  // Handle click outside to close on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target as Node)) {
        setIsHovered(false);
      }
    };

    const handleScroll = () => {
      setIsHovered(false);
    };

    if (isHovered) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('scroll', handleScroll, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, [isHovered]);

  if (isLoading || !data?.isPlaying) {
    return null;
  }

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      ref={widgetRef}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-20 right-4 md:right-6 z-40"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setIsHovered(!isHovered)}
    >
      <motion.div
        initial={false}
        animate={{
          width: isHovered ? 340 : 56,
        }}
        transition={{
          duration: 0.3,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="bg-background/95 backdrop-blur-xl border border-border shadow-2xl rounded-2xl overflow-hidden"
      >
        <AnimatePresence mode="wait">
          {!isHovered ? (
            <motion.div
              key="collapsed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="w-14 h-14 flex items-center justify-center"
            >
              <div className="relative">
                <motion.div 
                  className="absolute -inset-1 bg-linear-to-r from-green-500 to-emerald-500 rounded-full blur opacity-75"
                  animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.75, 0.9, 0.75],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <motion.div
                  animate={{
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Music className="relative w-6 h-6 text-green-500" />
                </motion.div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="p-4"
            >
              <div className="flex items-start gap-3">
                {/* Album Art */}
                {data.albumImageUrl && (
                  <motion.div 
                    className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden shadow-lg"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Image
                      src={data.albumImageUrl}
                      alt={data.album || 'Album art'}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
                  </motion.div>
                )}

                {/* Song Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-foreground truncate">
                        {data.title}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                        {data.artist}
                      </p>
                    </div>
                    {data.songUrl && (
                      <a
                        href={data.songUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 text-green-500 hover:text-green-600 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  {/* Progress Bar */}
                  {data.progress !== undefined && data.duration !== undefined && (
                    <div className="mt-3">
                      <div className="relative h-1 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className="absolute inset-y-0 left-0 bg-linear-to-r from-green-500 to-emerald-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${localProgress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          {formatTime(data.progress)}
                        </span>
                        <div className="flex items-center gap-1">
                          <div className="flex gap-0.5 items-end h-3">
                            {[...Array(3)].map((_, i) => (
                              <motion.div
                                key={i}
                                className="w-0.5 bg-green-500 rounded-full"
                                animate={{
                                  height: ['40%', '100%', '40%'],
                                }}
                                transition={{
                                  duration: 0.7,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                  delay: i * 0.15,
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-green-500 font-medium ml-1">
                            Playing
                          </span>
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {formatTime(data.duration)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
