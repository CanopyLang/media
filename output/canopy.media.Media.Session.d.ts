export const clearActionHandler: (p0: SessionAction) => Cmd<MSG>;

export const clearMetadata: Cmd<MSG>;

export const clearSeekBackwardHandler: Cmd<MSG>;

export const clearSeekForwardHandler: Cmd<MSG>;

export const clearSeekToHandler: Cmd<MSG>;

export const playbackStateToString: (p0: PlaybackState) => string;

export const sessionActionToString: (p0: SessionAction) => string;

export const setActionHandler: (p0: SessionAction, p1: MSG) => Cmd<MSG>;

export const setMetadata: (p0: { readonly album: string; readonly artist: string; readonly artwork: ReadonlyArray<{ readonly sizes: string; readonly src: string; readonly type_: string }>; readonly title: string }) => Cmd<MSG>;

export const setPlaybackState: (p0: PlaybackState) => Cmd<MSG>;

export const setPositionState: (p0: { readonly duration: number; readonly playbackRate: number; readonly position: number }) => Cmd<MSG>;

export const setSeekBackwardHandler: (p0: (p0: number) => MSG) => Cmd<MSG>;

export const setSeekForwardHandler: (p0: (p0: number) => MSG) => Cmd<MSG>;

export const setSeekToHandler: (p0: (p0: number, p1: boolean) => MSG) => Cmd<MSG>;

export type PlaybackState = { readonly $: 'Playing' } | { readonly $: 'Paused' } | { readonly $: 'SessionNone' };

export type SessionAction = { readonly $: 'ActionPlay' } | { readonly $: 'ActionPause' } | { readonly $: 'ActionPreviousTrack' } | { readonly $: 'ActionNextTrack' } | { readonly $: 'ActionStop' } | { readonly $: 'ActionSkipAd' } | { readonly $: 'ActionToggleMicrophone' } | { readonly $: 'ActionToggleCamera' } | { readonly $: 'ActionHangUp' } | { readonly $: 'ActionToggleMute' };

export type Artwork = { readonly sizes: string; readonly src: string; readonly type_: string };

export type MediaMetadata = { readonly album: string; readonly artist: string; readonly artwork: ReadonlyArray<{ readonly sizes: string; readonly src: string; readonly type_: string }>; readonly title: string };

