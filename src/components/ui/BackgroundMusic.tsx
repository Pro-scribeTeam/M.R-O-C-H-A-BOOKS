"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";

/** Background track for each page that has music; other routes stay silent. */
const TRACKS: Record<string, string> = {
  "/": "/audio/landing-theme.mp3",
  "/order": "/audio/order-theme.mp3",
};
const VOLUME = 0.5;
const STORAGE_KEY = "ocha-music-muted";
const CHANGE_EVENT = "ocha-music-muted-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readMuted() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
  } catch {
    // Storage unavailable (private mode etc.): the choice lasts for this page only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** True when the gesture is on a link that leaves the current page. */
function leavesPage(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  const link = target.closest("a[href]");
  if (!link) return false;
  const url = new URL(link.getAttribute("href") ?? "", window.location.href);
  return url.origin !== window.location.origin || url.pathname !== window.location.pathname;
}

/**
 * Looping background music for the current page (see TRACKS), with a mute
 * toggle whose choice is shared by every page. Renders nothing on other routes.
 */
export default function BackgroundMusic() {
  const src = TRACKS[usePathname()];
  const muted = useSyncExternalStore(subscribe, readMuted, () => false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return Promise.reject(new Error("no audio element"));
    audio.volume = VOLUME;
    return audio.play();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!src || muted) {
      audio.pause();
      return;
    }

    const events = ["pointerdown", "keydown", "touchend"] as const;
    const removeListeners = () =>
      events.forEach((e) => window.removeEventListener(e, onGesture, true));
    function onGesture(e: Event) {
      if (leavesPage(e.target)) return;
      if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
      play().then(removeListeners, () => {});
    }

    // Step aside when another player on the page (e.g. the audiobook sample) starts.
    function onOtherPlay(e: Event) {
      if (e.target !== audio) audio?.pause();
    }
    document.addEventListener("play", onOtherPlay, true);

    // Browsers usually block autoplay with sound; fall back to the first gesture.
    play().catch(() => {
      events.forEach((e) => window.addEventListener(e, onGesture, true));
    });

    return () => {
      removeListeners();
      document.removeEventListener("play", onOtherPlay, true);
      audio.pause();
    };
  }, [src, muted, play]);

  if (!src) return null;

  const toggle = () => {
    const next = !muted;
    writeMuted(next);
    // Start playback inside the click itself so the browser allows it.
    if (!next) play().catch(() => {});
    else audioRef.current?.pause();
  };

  return (
    <>
      <audio key={src} ref={audioRef} src={src} loop preload="auto" />
      <button
        type="button"
        data-music-toggle
        onClick={toggle}
        aria-label="Mute background music"
        aria-pressed={muted}
        title={muted ? "Unmute music" : "Mute music"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all duration-200 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-2 active:scale-[0.98]"
      >
        {muted ? (
          <SpeakerSlash size={18} weight="bold" aria-hidden="true" />
        ) : (
          <SpeakerHigh size={18} weight="bold" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
