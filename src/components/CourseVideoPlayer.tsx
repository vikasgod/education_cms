"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { SAMPLE_YOUTUBE_VIDEO_ID } from "@/lib/youtube";

type YouTubePlayer = { destroy: () => void };
type YouTubeApi = {
  Player: new (
    iframe: HTMLIFrameElement,
    options: { events: { onStateChange: (event: { data: number }) => void } },
  ) => YouTubePlayer;
  PlayerState: { ENDED: number };
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<YouTubeApi> | null = null;

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeApiPromise) {
    youtubeApiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        if (window.YT) resolve(window.YT);
        else reject(new Error("YouTube player API did not initialize"));
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => reject(new Error("Could not load YouTube player API"));
      document.head.appendChild(script);
    });
  }
  return youtubeApiPromise;
}

export default function CourseVideoPlayer({
  videoId,
  title,
  posterUrl,
  onVideoEnded,
  isSample = false,
}: {
  videoId: string | null;
  title: string;
  posterUrl?: string;
  onVideoEnded?: () => void;
  isSample?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [usingPoster, setUsingPoster] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const [completionWarning, setCompletionWarning] = useState("");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onVideoEndedRef = useRef(onVideoEnded);
  const playableVideoId = videoId || SAMPLE_YOUTUBE_VIDEO_ID;
  const youtubeThumbnail = `https://img.youtube.com/vi/${playableVideoId}/hqdefault.jpg`;

  useEffect(() => {
    onVideoEndedRef.current = onVideoEnded;
  }, [onVideoEnded]);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !videoId || isSample || !onVideoEndedRef.current) return;
    let disposed = false;
    let player: YouTubePlayer | undefined;
    setCompletionWarning("");
    void loadYouTubeApi().then((api) => {
      if (disposed || !iframeRef.current) return;
      player = new api.Player(iframeRef.current, {
        events: {
          onStateChange: (event) => {
            if (event.data === api.PlayerState.ENDED) onVideoEndedRef.current?.();
          },
        },
      });
    }).catch((error: unknown) => {
      if (!disposed) {
        console.error("Could not initialize YouTube completion tracking", error);
        setCompletionWarning("Video completion could not be detected. Reload the page and try again.");
      }
    });
    return () => {
      disposed = true;
      player?.destroy();
    };
  }, [isOpen, videoId, isSample]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Play ${isSample ? "sample video for " : ""}${title}`}
        style={{ position: "relative", display: "block", width: "100%", aspectRatio: "16 / 9", overflow: "hidden", padding: 0, border: 0, borderRadius: 14, background: "#111827", cursor: "pointer", textAlign: "left" }}
      >
        {!thumbnailFailed && (
          <img
            src={usingPoster && posterUrl ? posterUrl : youtubeThumbnail}
            alt=""
            onError={() => {
              if (!usingPoster && posterUrl) setUsingPoster(true);
              else setThumbnailFailed(true);
            }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
          />
        )}
        <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "linear-gradient(0deg, #0008, transparent 55%)" }}>
          <span style={{ display: "grid", placeItems: "center", width: 72, height: 72, borderRadius: "50%", background: "#3157d5", color: "white", boxShadow: "0 6px 24px #0006" }}>
            <Play size={30} fill="currentColor" />
          </span>
        </span>
        <span style={{ position: "absolute", left: 18, right: 18, bottom: 14, color: "white", fontSize: 16, fontWeight: 800, textShadow: "0 1px 5px #000" }}>
          {isSample ? "Sample video · " : ""}{title}
        </span>
      </button>
      {isSample && (
        <p style={{ color: "#b54708", fontSize: 13, marginBottom: 0 }}>
          Showing a sample video. Add a valid YouTube URL or iframe embed in course settings to use your own video.
        </p>
      )}
      {isOpen && (
        <div
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "grid",
            placeItems: "center",
            padding: 20,
            background: "rgba(10, 18, 35, .82)",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`${title} video player`}
            style={{ width: "min(960px, 100%)", overflow: "hidden", borderRadius: 16, background: "#111827", boxShadow: "0 24px 80px #0008" }}
          >
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "12px 16px", color: "white" }}>
              <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</strong>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close video player"
                style={{ display: "grid", placeItems: "center", width: 38, height: 38, flex: "0 0 auto", border: 0, borderRadius: 9, background: "#ffffff1a", color: "white", cursor: "pointer" }}
              >
                <X size={21} />
              </button>
            </header>
            <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", background: "#000" }}>
              <iframe
                ref={iframeRef}
                src={`https://www.youtube.com/embed/${playableVideoId}?autoplay=1&rel=0&controls=0&disablekb=1&fs=0&enablejsapi=1&playsinline=1`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
              />
            </div>
            {completionWarning && <p role="alert" style={{ color: "#fecaca", padding: "0 16px 12px", margin: 0 }}>{completionWarning}</p>}
          </section>
        </div>
      )}
    </>
  );
}
