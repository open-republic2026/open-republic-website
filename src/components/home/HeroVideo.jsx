// The market video on the homepage (Toch, 17 December 2026): Kawran Bazar in Dhaka, filmed by Mohammad Naeem Hossain, free
// to use under the Pexels licence and stored in Sanity. It plays muted at three-quarter speed, fades each time it starts
// again, stops while it is off screen, and is not downloaded when the browser asks to save data. Visitors who prefer
// reduced motion see a still frame. The picture under it is the video's first frame, so the space is never empty. To change the video, upload a new one to Sanity and replace these.
import React, { useEffect, useRef, useState } from 'react';

const VIDEO = {
  large: 'https://cdn.sanity.io/files/y30kjbe0/production/05ba2d25a29d796dadf647717f82b1e4d56f52fd.mp4', // 1920x1080, 10.8 MB
  medium: 'https://cdn.sanity.io/files/y30kjbe0/production/f2b1af41aedbb76c03924a0234a5c02ad8c4d83c.mp4', // 1280x720, 5.8 MB
  small: 'https://cdn.sanity.io/files/y30kjbe0/production/d6425cb71336ed988570c3146f6069dc00bf22d8.mp4', // 960x540, 3.7 MB
};
const RATE = 0.75;
const FADE = 1; // seconds of fade before the video starts again

export default function HeroVideo() {
  const ref = useRef(null);
  const visible = useRef(true);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  const sync = () => {
    const v = ref.current;
    if (!v || !v.getAttribute('src')) return;
    if (pausedRef.current || !visible.current) { v.pause(); return; }
    v.playbackRate = RATE;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };

  useEffect(() => {
    const v = ref.current;
    const c = navigator.connection || {};
    if (!v || c.saveData) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = true; setPaused(true); }
    const w = v.clientWidth;
    const px = w * (window.devicePixelRatio || 1);
    const show = () => { v.setAttribute('data-on', ''); v.removeAttribute('data-dim'); };
    const loaded = () => { if (pausedRef.current) show(); };
    const time = () => { if (v.duration && (v.duration - v.currentTime) / (v.playbackRate || 1) < FADE) v.setAttribute('data-dim', ''); };
    const ended = () => { v.currentTime = 0; sync(); };
    v.muted = true;
    v.defaultPlaybackRate = RATE;
    v.preload = 'auto';
    v.addEventListener('loadeddata', loaded);
    v.addEventListener('playing', show);
    v.addEventListener('timeupdate', time);
    v.addEventListener('ended', ended);
    v.src = /2g|3g/.test(c.effectiveType || '') || w < 480 ? VIDEO.small : px > 1300 ? VIDEO.large : VIDEO.medium;
    const seen = new IntersectionObserver((entries) => { visible.current = entries[entries.length - 1].isIntersecting; sync(); });
    seen.observe(v);
    sync();
    return () => {
      seen.disconnect();
      v.removeEventListener('loadeddata', loaded);
      v.removeEventListener('playing', show);
      v.removeEventListener('timeupdate', time);
      v.removeEventListener('ended', ended);
    };
  }, []);

  const toggle = () => { pausedRef.current = !paused; setPaused(!paused); sync(); };

  return (
    <div className="hm-video">
      <img src="/images/home-market.jpg" alt="Traders and porters at a street market in Dhaka, Bangladesh" width="1280" height="960" />
      <video ref={ref} muted playsInline preload="none" disablePictureInPicture tabIndex={-1} aria-hidden="true" />
      <button type="button" onClick={toggle} aria-label={paused ? 'Play the video' : 'Pause the video'}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d={paused ? 'M3 1l9 6-9 6z' : 'M2.5 1h3v12h-3zM8.5 1h3v12h-3z'} fill="currentColor" /></svg>
      </button>
    </div>
  );
}
