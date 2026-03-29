import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Pressable, Dimensions, StyleSheet, ActivityIndicator, Modal, SafeAreaView, StatusBar, LayoutChangeEvent } from 'react-native';
import { VideoView, useVideoPlayer, VideoSource } from 'expo-video';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

const { width } = Dimensions.get('window');

interface VideoPlayerProps {
  videoUrl: string;
  thumbnail?: string;
  title: string;
  onPlay?: () => void;
  onPause?: () => void;
  onEnd?: () => void;
  autoPlay?: boolean;
  showControls?: boolean;
}

export default function VideoPlayer({
  videoUrl,
  thumbnail,
  title,
  onPlay,
  onPause,
  onEnd,
  autoPlay = false,
  showControls = true
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [showControlsOverlay, setShowControlsOverlay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);
  const lastLoopAtRef = useRef<number>(0);
  
  const player = useVideoPlayer(videoUrl, (player) => {
    // enable player loop where supported
    try { (player as any).loop = true; } catch {}
    player.muted = false;
    try {
      // normalize playback speed to 1x
      // @ts-ignore
      player.rate = 1.0;
      // @ts-ignore
      player.playbackRate = 1.0;
    } catch {}
    // Ensure video doesn't autoplay
    try {
      player.pause();
    } catch {}
  });

  // Ensure video doesn't start automatically when component mounts
  useEffect(() => {
    try {
      player.pause();
      setIsPlaying(false);
    } catch {}
  }, [player]);

  // Poll for duration/position updates (best-effort across versions)
  useEffect(() => {
    const id = setInterval(() => {
      try {
        const anyPlayer: any = player as any;
        const dur = anyPlayer?.duration ?? anyPlayer?.durationMillis ?? (anyPlayer?.getDuration?.() ?? 0);
        const posSec = anyPlayer?.currentTime ?? anyPlayer?.position ?? null;
        const posMs = anyPlayer?.positionMillis ?? (typeof posSec === 'number' ? posSec * 1000 : null);
        if (typeof dur === 'number' && dur > 0) {
          setDuration(dur > 10000 ? dur : dur * 1000);
        }
        if (typeof posMs === 'number') {
          setPosition(posMs);
        }
        // Loop detection fallback: if near end and playing, restart from 0 and continue
        const durationMs = (typeof dur === 'number') ? (dur > 10000 ? dur : dur * 1000) : 0;
        if (
          isPlaying && durationMs > 0 && typeof posMs === 'number' &&
          posMs >= durationMs - 250
        ) {
          const now = Date.now();
          if (now - (lastLoopAtRef.current || 0) > 800) {
            // seek to start and keep playing
            try {
              if (typeof anyPlayer?.seek === 'function') anyPlayer.seek(0);
              else if (typeof anyPlayer?.seekTo === 'function') anyPlayer.seekTo(0);
              else if (typeof anyPlayer?.setPositionAsync === 'function') anyPlayer.setPositionAsync(0);
              else if (typeof anyPlayer?.setPosition === 'function') anyPlayer.setPosition(0);
              else if ('currentTime' in anyPlayer) anyPlayer.currentTime = 0;
              if (typeof anyPlayer?.play === 'function') anyPlayer.play();
            } catch {}
            lastLoopAtRef.current = now;
          }
        }
      } catch {}
    }, 250);
    return () => clearInterval(id);
  }, [player]);

  const handlePlayPause = () => {
    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
      onPause?.();
    } else {
      // Enter fullscreen on play
      setIsFullscreen(true);
      setTimeout(() => {
        player.play();
        setIsPlaying(true);
        onPlay?.();
      }, 0);
    }
  };

  const handleSeek = async (millis: number) => {
    try {
      const anyPlayer: any = player as any;
      if (typeof anyPlayer?.seek === 'function') {
        anyPlayer.seek(millis / 1000);
      } else if (typeof anyPlayer?.seekTo === 'function') {
        anyPlayer.seekTo(millis / 1000);
      } else if (typeof anyPlayer?.setPositionAsync === 'function') {
        await anyPlayer.setPositionAsync(millis);
      } else if (typeof anyPlayer?.setPosition === 'function') {
        anyPlayer.setPosition(millis);
      } else if ('currentTime' in anyPlayer) {
        anyPlayer.currentTime = millis / 1000;
      }
      setPosition(millis);
    } catch {}
  };

  const onProgressLayout = (e: LayoutChangeEvent) => {
    setProgressWidth(e.nativeEvent.layout.width);
  };

  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (duration === 0) return 0;
    return (position / duration) * 100;
  };

  // SVG Icons
  const PlayIcon = ({ size = 24, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M8 5v14l11-7z" fill={color}/>
    </Svg>
  );

  const PauseIcon = ({ size = 24, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2"/>
      <Path d="M8 5v14M16 5v14" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const VolumeIcon = ({ size = 20, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M11 5L6 9H2v6h4l5 4V5z" stroke={color} strokeWidth="2"/>
      <Path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  const FullscreenIcon = ({ size = 20, color = '#FFFFFF' }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" stroke={color} strokeWidth="2"/>
    </Svg>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.videoContainer}
        onPress={() => {
          // Don't do anything on tap - only the play button should start the video
          // This prevents accidental autoplay
        }}
        activeOpacity={1}
      >
        {!isFullscreen && (
          <VideoView
            key={videoUrl}            // חשוב: רענון על שינוי URL חתום
            style={styles.video}
            player={player}
            allowsPictureInPicture
            contentFit="cover"
          />
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        )}

        {/* Controls Overlay */}
        {/* Inline overlay disabled - fullscreen handles controls */}
        {false && showControls && (showControlsOverlay || !isPlaying) && (
          <View style={styles.controlsOverlay}>
            {/* Top Controls - show close when fullscreen and overlay is visible */}
            <View style={styles.topControls}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </View>

            {/* Center Play/Pause: when overlay visible and playing show Pause, when paused show Play */}
            <View style={styles.centerControls}>
              {showControlsOverlay && isPlaying && (
                <TouchableOpacity
                  style={styles.playButton}
                  onPress={() => {
                    player.pause();
                    setIsPlaying(false);
                    setShowControlsOverlay(false);
                    onPause?.();
                  }}
                >
                  <PauseIcon size={32} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              {!isPlaying && (
                <TouchableOpacity
                  style={styles.playButton}
                  onPress={() => {
                    player.play();
                    setIsPlaying(true);
                    setShowControlsOverlay(false);
                    onPlay?.();
                  }}
                >
                  <PlayIcon size={32} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <Pressable
                  style={styles.progressBar}
                  onLayout={onProgressLayout}
                  onPress={(evt) => {
                    if (!duration || !progressWidth) return;
                    const x = evt.nativeEvent.locationX;
                    const pct = Math.max(0, Math.min(1, x / progressWidth));
                    const target = Math.floor(duration * pct);
                    handleSeek(target);
                  }}
                >
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${getProgressPercentage()}%` }
                    ]} 
                  />
                  <View
                    pointerEvents="none"
                    style={[
                      styles.progressThumb,
                      { left: `${getProgressPercentage()}%` }
                    ]}
                  />
                </Pressable>
              </View>

              {/* Time and Controls */}
              <View style={styles.timeControls}>
                <Text style={styles.timeText}>
                  {formatTime(position)} / {formatTime(duration)}
                </Text>
                
                <View style={styles.rightControls}>
                  <TouchableOpacity style={styles.controlButton}>
                    <VolumeIcon size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.controlButton}>
                    <FullscreenIcon size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Big Play Button Overlay - only show when not playing and not fullscreen */}
        {!isFullscreen && !isPlaying && (
          <View style={styles.playOverlay}>
            <TouchableOpacity
              style={styles.bigPlayButton}
              onPress={() => {
                setIsFullscreen(true);
                setTimeout(() => {
                  try { (player as any)?.play?.(); } catch {}
                  setIsPlaying(true);
                  onPlay?.();
                }, 0);
              }}
            >
              <PlayIcon size={40} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* Fullscreen modal */}
      <Modal
        visible={isFullscreen}
        animationType="fade"
        presentationStyle="fullScreen"
        onRequestClose={() => {
          player.pause();
          setIsPlaying(false);
          setIsFullscreen(false);
        }}
      >
        <SafeAreaView style={styles.fullscreenRoot}>
          <StatusBar hidden />
          <View style={styles.fullscreenVideoWrap}>
            <VideoView
              key={`fs_${videoUrl}`}
              style={styles.fullscreenVideo}
              player={player}
              allowsPictureInPicture
              contentFit="cover"
            />

            {/* Tap to toggle overlay; don't autoplay on tap */}
            <Pressable
              style={styles.centerControlsFs}
              onPress={() => {
                // Only toggle overlay, don't autoplay
                setShowControlsOverlay(!showControlsOverlay);
              }}
            />

            {/* Show play button when not playing in fullscreen */}
            {!isPlaying && !showControlsOverlay && (
              <View style={styles.centerControlsFs}>
                <TouchableOpacity
                  style={styles.bigPlayButton}
                  onPress={() => {
                    try { (player as any)?.play?.(); } catch {}
                    setIsPlaying(true);
                    onPlay?.();
                  }}
                >
                  <PlayIcon size={60} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            )}

            {showControlsOverlay && (
              <>
                {/* Top back arrow */}
                <TouchableOpacity
                  onPress={() => {
                    try { (player as any)?.pause?.(); } catch {}
                    setIsPlaying(false);
                    setIsFullscreen(false);
                  }}
                  style={styles.backArrow}
                >
                  <Text style={styles.backArrowText}>‹</Text>
                </TouchableOpacity>

                {/* Bottom toolbar with play/pause and scrubber */}
                <View style={styles.bottomToolbarFs}>
                  <TouchableOpacity
                    style={styles.controlButtonFs}
                    onPress={() => {
                      if (isPlaying) {
                        try { (player as any)?.pause?.(); } catch {}
                        setIsPlaying(false);
                        onPause?.();
                      } else {
                        try { (player as any)?.play?.(); } catch {}
                        setIsPlaying(true);
                        onPlay?.();
                      }
                    }}
                  >
                    {isPlaying ? (
                      <PauseIcon size={24} color="#FFFFFF" />
                    ) : (
                      <PlayIcon size={24} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>

                  <Pressable
                    style={styles.progressBarFs}
                    onLayout={onProgressLayout}
                    onPress={(evt) => {
                      if (!duration || !progressWidth) return;
                      const x = evt.nativeEvent.locationX;
                      const pct = Math.max(0, Math.min(1, x / progressWidth));
                      const target = Math.floor(duration * pct);
                      handleSeek(target);
                    }}
                    onTouchStart={(evt) => {
                      if (!duration || !progressWidth) return;
                      const x = (evt.nativeEvent as any).locationX || 0;
                      const pct = Math.max(0, Math.min(1, x / progressWidth));
                      handleSeek(Math.floor(duration * pct));
                    }}
                    onTouchMove={(evt) => {
                      if (!duration || !progressWidth) return;
                      const x = (evt.nativeEvent as any).locationX || 0;
                      const pct = Math.max(0, Math.min(1, x / progressWidth));
                      handleSeek(Math.floor(duration * pct));
                    }}
                  >
                    <View style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} />
                    <View pointerEvents="none" style={[styles.progressThumb, { left: `${getProgressPercentage()}%` }]} />
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 12,
    fontWeight: '600',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'space-between',
  },
  topControls: {
    padding: 16,
    paddingTop: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  centerControls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomControls: {
    padding: 16,
    paddingBottom: 20,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    position: 'relative',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 2,
  },
  progressThumb: {
    position: 'absolute',
    top: -10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D4AF37',
    marginLeft: -12,
  },
  timeControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bigPlayButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  fullscreenRoot: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullscreenHeader: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  fullscreenClose: {
    width: 60,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenTitle: {
    flex: 1,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '800',
  },
  fullscreenVideoWrap: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullscreenVideo: {
    width: '100%',
    height: '100%',
  },
  fullscreenCloseAbsolute: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerControlsFs: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrowText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 28,
  },
  bottomToolbarFs: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButtonFs: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  progressBarFs: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 3,
    position: 'relative',
  },
});
