export const autoplay: (p0: boolean) => Attribute<MSG>;

export const controls: (p0: boolean) => Attribute<MSG>;

export const crossorigin: (p0: CrossOrigin) => Attribute<MSG>;

export const crossoriginToString: (p0: CrossOrigin) => string;

export const defaultState: { readonly buffered: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly currentSrc: string; readonly currentTime: number; readonly defaultMuted: boolean; readonly defaultPlaybackRate: number; readonly duration: number; readonly ended: boolean; readonly error: { readonly $: 'Just'; readonly a: Error } | { readonly $: 'Nothing' }; readonly loop: boolean; readonly muted: boolean; readonly networkState: NetworkState; readonly paused: boolean; readonly playbackRate: number; readonly played: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly readyState: ReadyState; readonly seekable: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly seeking: boolean; readonly videoHeight: number; readonly videoWidth: number; readonly volume: number };

export const errorToString: (p0: Error) => string;

export const fastSeek: (p0: MediaId, p1: number) => Cmd<MSG>;

export const getState: (p0: MediaId) => Task<Error, { readonly buffered: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly currentSrc: string; readonly currentTime: number; readonly defaultMuted: boolean; readonly defaultPlaybackRate: number; readonly duration: number; readonly ended: boolean; readonly error: { readonly $: 'Just'; readonly a: Error } | { readonly $: 'Nothing' }; readonly loop: boolean; readonly muted: boolean; readonly networkState: NetworkState; readonly paused: boolean; readonly playbackRate: number; readonly played: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly readyState: ReadyState; readonly seekable: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly seeking: boolean; readonly videoHeight: number; readonly videoWidth: number; readonly volume: number }>;

export const getStreamType: (p0: MediaId) => Task<Never, StreamType>;

export const id: (p0: string) => MediaId;

export const isLive: (p0: MediaId) => Task<Never, boolean>;

export const liveLatency: (p0: MediaId) => Task<Never, number>;

export const livePlaybackEdge: (p0: MediaId) => Task<Never, number>;

export const load: (p0: MediaId) => Cmd<MSG>;

export const loop: (p0: boolean) => Attribute<MSG>;

export const muted: (p0: boolean) => Attribute<MSG>;

export const networkStateToString: (p0: NetworkState) => string;

export const pause: (p0: MediaId) => Cmd<MSG>;

export const play: (p0: MediaId) => Task<Error, void>;

export const playCmd: (p0: MediaId) => Cmd<MSG>;

export const preload: (p0: Preload) => Attribute<MSG>;

export const preloadToString: (p0: Preload) => string;

export const readyStateToString: (p0: ReadyState) => string;

export const seek: (p0: MediaId, p1: number) => Cmd<MSG>;

export const seekToLatency: (p0: MediaId, p1: number) => Cmd<MSG>;

export const seekToLive: (p0: MediaId) => Cmd<MSG>;

export const setDefaultPlaybackRate: (p0: MediaId, p1: number) => Cmd<MSG>;

export const setLoop: (p0: MediaId, p1: boolean) => Cmd<MSG>;

export const setMuted: (p0: MediaId, p1: boolean) => Cmd<MSG>;

export const setPlaybackRate: (p0: MediaId, p1: number) => Cmd<MSG>;

export const setVolume: (p0: MediaId, p1: number) => Cmd<MSG>;

export const source: (p0: string) => { readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string };

export const sourceElement: (p0: { readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string }) => Node<MSG>;

export const sourceWithType: (p0: string, p1: string) => { readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string };

export const src: (p0: string) => Attribute<MSG>;

export const unwrapId: (p0: MediaId) => string;

export type CrossOrigin = { readonly $: 'Anonymous' } | { readonly $: 'UseCredentials' };

export type Error = { readonly $: 'Aborted' } | { readonly $: 'AutoplayBlocked' } | { readonly $: 'NetworkError' } | { readonly $: 'DecodeError' } | { readonly $: 'SourceNotSupported' } | { readonly $: 'ElementNotFound' } | { readonly $: 'PermissionDenied' } | { readonly $: 'NotSupported' } | { readonly $: 'InvalidArgument' };

export type MediaId = { readonly $: 'MediaId'; readonly a: string };

export type NetworkState = { readonly $: 'NetworkEmpty' } | { readonly $: 'NetworkIdle' } | { readonly $: 'NetworkLoading' } | { readonly $: 'NetworkNoSource' };

export type Preload = { readonly $: 'PreloadNone' } | { readonly $: 'PreloadMetadata' } | { readonly $: 'PreloadAuto' };

export type ReadyState = { readonly $: 'HaveNothing' } | { readonly $: 'HaveMetadata' } | { readonly $: 'HaveCurrentData' } | { readonly $: 'HaveFutureData' } | { readonly $: 'HaveEnoughData' };

export type StreamType = { readonly $: 'Live' } | { readonly $: 'OnDemand' };

export type MimeType = string;

export type Source = { readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string };

export type State = { readonly buffered: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly currentSrc: string; readonly currentTime: number; readonly defaultMuted: boolean; readonly defaultPlaybackRate: number; readonly duration: number; readonly ended: boolean; readonly error: { readonly $: 'Just'; readonly a: Error } | { readonly $: 'Nothing' }; readonly loop: boolean; readonly muted: boolean; readonly networkState: NetworkState; readonly paused: boolean; readonly playbackRate: number; readonly played: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly readyState: ReadyState; readonly seekable: ReadonlyArray<{ readonly end: number; readonly start: number }>; readonly seeking: boolean; readonly videoHeight: number; readonly videoWidth: number; readonly volume: number };

export type TimeRange = { readonly end: number; readonly start: number };

