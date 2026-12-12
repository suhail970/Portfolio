"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

const MEDIA: Record<Theme, { video: string; poster: string }> = {
  light: { video: "/LightMode/profile-light.mp4", poster: "/LightMode/frame_001.webp" },
  dark: { video: "/DarkMode/profile-dark.mp4", poster: "/DarkMode/frame_001.webp" },
};

const IMAGE_ALT = "Suhail outdoors";
const PLAYBACK_RATE = 0.35;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function ProfileImageSlideshow({ theme }: { theme: Theme }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<Theme, HTMLVideoElement | null>>({ light: null, dark: null });
  const reducedMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    const shouldPlay = inView && documentVisible && !reducedMotion;

    (Object.keys(videoRefs.current) as Theme[]).forEach((key) => {
      const video = videoRefs.current[key];
      if (!video) return;

      video.playbackRate = PLAYBACK_RATE;

      if (shouldPlay && key === theme) {
        video.muted = true;
        const playback = video.play();
        if (playback && typeof playback.catch === "function") playback.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [theme, inView, documentVisible, reducedMotion]);

  return (
    <div ref={containerRef} className="profile-frame-stack" role="img" aria-label={IMAGE_ALT}>
      {reducedMotion ? (
        <img
          className="profile-frame is-active"
          src={MEDIA[theme].poster}
          alt=""
          draggable={false}
          decoding="async"
        />
      ) : (
        (Object.keys(MEDIA) as Theme[]).map((key) => (
          <video
            key={key}
            ref={(element) => { videoRefs.current[key] = element; }}
            className={`profile-frame profile-video${key === theme ? " is-active" : ""}`}
            src={MEDIA[key].video}
            poster={MEDIA[key].poster}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
          />
        ))
      )}
    </div>
  );
}
