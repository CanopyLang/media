# canopy/media — TODO

## Status: Production Ready (v3.0.0)

Declarative media playback. Audio/video elements, playback control, text tracks, Media Session API, Picture-in-Picture.

---

## Audit Fixes (v1.0.1) — All Resolved

- [x] `ElementNotFound` error variant — distinguishes missing DOM element from unsupported format
- [x] `isFullscreen` / `exitFullscreenCmd` — now checks `webkitFullscreenElement` for Safari < 16.4
- [x] Dead `return` statements removed from `trackKindToString`, `trackModeToString`, `playbackStateToString`
- [x] `decodeDuration` — now uses `Decode.oneOf [Decode.float, Decode.null 0.0]` to handle NaN→null
- [x] `onError` retyped from `Int` to `Error` — callers get typed errors, null error object handled
- [x] `onVolumeChange` signature changed to `(Float -> Bool -> msg)` — now includes muted flag
- [x] `play()` error mapping — `NotAllowedError` → `Aborted`, everything else → `Network`
- [x] `setPositionState` position clamping — prevents W3C spec TypeError when position > duration
- [x] `playsInline False` / `disablePictureInPicture False` — now use `Attr.classList []` (no empty class attribute)
- [x] `sourceToHtml` deduplicated — now lives in `Media.sourceElement`; Audio and Video delegate to it
- [x] `MediaId(..)` import removed from Audio.can and Video.can (constructor not needed externally)
- [x] 6 missing HTML5 events added: `onLoadStart`, `onSuspend`, `onAbort`, `onEmptied`, `onLoadedData`, `onPlaying`
- [x] 3 video-specific events added: `onEnterPictureInPicture`, `onLeavePictureInPicture`, `onResize`
- [x] `setActionHandler` / `clearActionHandler` added to `Media.Session`
- [x] Event tests strengthened with real decoder assertions

---

## v2.0.0 API Completion — All Resolved

- [x] `State` snapshot extended: `currentSrc`, `seekable`, `played`, `defaultPlaybackRate`
- [x] `setDefaultPlaybackRate` command added
- [x] `Media.Capabilities` module: `canPlayType`, `queryDecoding`, all supporting types
- [x] `NavigationUI` type + `requestFullscreenWith` with options
- [x] `isFullscreenAvailable` feature detection
- [x] `onFullscreenChange` / `onFullscreenError` event handlers
- [x] `SessionAction` seek variants removed (breaking); seek details now in typed handlers
- [x] `setSeekBackwardHandler` / `setSeekForwardHandler` / `setSeekToHandler` with OS details
- [x] `clearSeekBackwardHandler` / `clearSeekForwardHandler` / `clearSeekToHandler`
- [x] 5 conferencing actions: `ActionSkipAd`, `ActionToggleMicrophone`, `ActionToggleCamera`, `ActionHangUp`, `ActionToggleMute`
- [x] `TrackInfo` type alias for track enumeration
- [x] `listTracks` — enumerate all text tracks with metadata
- [x] `getActiveCues` — read currently active cues for a track

## v3.0.0 Production Hardening — All Resolved

- [x] `Error` type redesigned — 9 variants; `Network`→`NetworkError`, `Decode`→`DecodeError`; added `AutoplayBlocked`, `PermissionDenied`, `NotSupported`, `InvalidArgument`
- [x] `State` snapshot extended: `videoWidth`, `videoHeight`, `defaultMuted`, `error`
- [x] `enterPictureInPicture` returns `Task Error PictureInPictureWindow` (was `Task Error ()`)
- [x] `pictureInPictureElement` added — reads `document.pictureInPictureElement`
- [x] `addCue` / `removeCue` / `setTrackMode` upgraded to `Task Error ()` (were `Cmd msg`)
- [x] `setCueChangeHandler` / `clearCueChangeHandler` added for `TextTrack.cuechange` events
- [x] `DecodingConfig` redesigned — `DecodingQuery` union replaces `Maybe video / Maybe audio`
- [x] `fastSeek` command added — keyframe-snapping seek for scrubbing
- [x] FFI correctness: `seekCmd` guarded, `canPlayTypeTask` releases element, `requestFullscreenWithCmd` catch narrowed, `queryDecodingTask` debug guard fixed

## Features to Add

- [ ] Media loading state management (buffering progress)
- [ ] Playlist management — queue of media sources with next/previous
- [ ] Equalizer integration via canopy/web-audio
- [ ] Cast API integration (Chromecast, AirPlay)
- [ ] Adaptive bitrate streaming (HLS/DASH manifest parsing)
- [ ] Subtitle/caption file loading (WebVTT, SRT)
- [ ] Media fragment URI support (#t=10,20)
- [ ] `captureStream` (v3, companion to WebRTC/recorder packages)
