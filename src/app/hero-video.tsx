"use client";

import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";

const VIDEO = "https://res.cloudinary.com/dgwt1fgpw/video/upload";

const subscribe = () => () => {};

/**
 * The hero's background video, the hero text (children) and the video's Play/Pause button,
 * in that order, so the button comes after the hero's links when tabbing. The video plays on
 * its own unless the visitor asked for reduced motion; the button appears once the page's
 * script has loaded, because only then can it work.
 */
export function HeroVideo({ children }: { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(true);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    // React doesn't always apply `muted` before play(); browsers only autoplay muted video.
    el.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // If the browser refuses to autoplay, the button simply keeps saying "Play video".
      el.play()?.catch(() => {});
    }
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play()?.catch(() => {});
    else el.pause();
  }

  return (
    <>
      <video
        ref={video}
        className="hero-video"
        data-testid="hero-video"
        muted
        loop
        playsInline
        preload="metadata"
        poster={`${VIDEO}/so_8,w_1280,q_auto/v1753906902/Social67video_jscdrc.jpg`}
        aria-hidden="true"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        <source
          src={`${VIDEO}/q_auto:eco,vc_h264,w_960/v1753906902/Social67video_jscdrc.mp4`}
          type="video/mp4"
        />
      </video>
      <div className="hero-overlay"></div>
      {children}
      <button className="video-toggle" type="button" hidden={!hydrated} onClick={toggle}>
        {paused ? "Play video" : "Pause video"}
      </button>
    </>
  );
}
