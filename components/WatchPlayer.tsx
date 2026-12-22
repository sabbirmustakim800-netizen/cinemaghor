"use client";

import { useCallback, useRef, useState, type RefObject } from "react";
import AdGate from "./AdGate";
import { AD_TIMINGS } from "@/lib/adConfig";
import type { Movie } from "@/lib/types";

type VideoGate = { kind: "preroll" | "midroll"; seconds: number } | null;

type Props = {
  movie: Movie;
  videoRef: RefObject<HTMLVideoElement | null>;
  // While a download ad gate is open, do not trigger midroll
  blocked: boolean;
};

export default function WatchPlayer({ movie, videoRef, blocked }: Props) {
  const preRollDone = useRef(false);
  const watched = useRef(0);
  const lastTime = useRef<number | null>(null);
  const blockedRef = useRef(blocked);
  blockedRef.current = blocked;

  const [gate, setGate] = useState<VideoGate>(null);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);

  const play = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {
      /* User can press play again */
    });
  }, [videoRef]);

  // Play from overlay: show preroll first (if not done), then the video
  const handleStart = useCallback(() => {
    if (!preRollDone.current) {
      preRollDone.current = true;
      setGate({ kind: "preroll", seconds: AD_TIMINGS.prerollSeconds });
      return;
    }
    play();
  }, [play]);

  const onPlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    // If preroll is not done, pause the video and show the ad
    if (!preRollDone.current) {
      v.pause();
      preRollDone.current = true;
      setStarted(false);
      setGate({ kind: "preroll", seconds: AD_TIMINGS.prerollSeconds });
      return;
    }
    lastTime.current = v.currentTime;
    setEnded(false);
    setStarted(true);
  }, [videoRef]);

  const onTimeUpdate = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (gate || blockedRef.current || v.paused || v.seeking) {
      lastTime.current = v.currentTime;
      return;
    }
    const last = lastTime.current;
    lastTime.current = v.currentTime;
    if (last === null) return;
    const delta = v.currentTime - last;
    // Normal playback delta is about 0.25s; ignore big jumps (seeks)
    if (delta > 0 && delta <= 2.5) watched.current += delta;
    if (watched.current >= AD_TIMINGS.midrollEverySeconds) {
      watched.current = 0;
      v.pause();
      setGate({ kind: "midroll", seconds: AD_TIMINGS.midrollSeconds });
    }
  }, [gate, videoRef]);

  const onGateDone = useCallback(() => {
    setGate(null);
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {
        setStarted(false);
      });
    }
  }, [videoRef]);

  return (
    <div className="player-shell">
      <video
        ref={videoRef}
        className="player"
        src={movie.videoUrl}
        poster={movie.backdrop || movie.poster || undefined}
        controls
        playsInline
        preload="metadata"
        onPlay={onPlay}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => {
          setEnded(true);
          watched.current = 0;
          lastTime.current = null;
        }}
      />

      {!started || ended ? (
        <button className="player-overlay" onClick={handleStart} aria-label="Play video">
          <span className="player-play">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="player-overlay-title">{ended ? "Watch again" : movie.title}</span>
          <span className="player-overlay-sub">
            {ended ? "Watch from the start" : "A 30-second ad plays before the video starts"}
          </span>
        </button>
      ) : null}

      {gate ? (
        <AdGate
          key={gate.kind}
          kind={gate.kind}
          seconds={gate.seconds}
          onDone={onGateDone}
        />
      ) : null}
    </div>
  );
}
