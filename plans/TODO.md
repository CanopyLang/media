# canopy/media — TODO

## Status: Production Ready (v1.0.0)

Declarative media playback. Audio/video elements, playback control, text tracks, Media Session API, Picture-in-Picture.

---

## Test Improvements

- [ ] Event tests use `Expect.pass` pattern (only verify function doesn't crash, not actual behavior) — strengthen with proper assertions
- [ ] Add tests for Video-specific functions (fullscreen, PiP, poster)
- [ ] Add tests for Media.Track module (track management commands)
- [ ] Add tests for Media.Session module (media session commands)

---

## Features to Add

- [ ] Media loading state management (buffering progress)
- [ ] Playlist management — queue of media sources with next/previous
- [ ] Equalizer integration via canopy/web-audio
- [ ] Cast API integration (Chromecast, AirPlay)
- [ ] Adaptive bitrate streaming (HLS/DASH manifest parsing)
- [ ] Subtitle/caption file loading (WebVTT, SRT)
- [ ] Media fragment URI support (#t=10,20)
