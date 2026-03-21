export const canPlayResultToString: (p0: CanPlayResult) => string;

export const canPlayType: (p0: string) => Task<Never, CanPlayResult>;

export const queryDecoding: (p0: { readonly query: DecodingQuery; readonly type_: DecodingType }) => Task<Never, { readonly powerEfficient: boolean; readonly smooth: boolean; readonly supported: boolean }>;

export type CanPlayResult = { readonly $: 'CannotPlay' } | { readonly $: 'MaybeCanPlay' } | { readonly $: 'ProbablyCanPlay' };

export type DecodingQuery = { readonly $: 'VideoOnly'; readonly a: { readonly bitrate: number; readonly contentType: string; readonly framerate: number; readonly height: number; readonly width: number } } | { readonly $: 'AudioOnly'; readonly a: { readonly bitrate: number; readonly channels: number; readonly contentType: string; readonly samplerate: number } } | { readonly $: 'VideoAndAudio'; readonly a: { readonly bitrate: number; readonly contentType: string; readonly framerate: number; readonly height: number; readonly width: number }; readonly b: { readonly bitrate: number; readonly channels: number; readonly contentType: string; readonly samplerate: number } };

export type DecodingType = { readonly $: 'DecodingFile' } | { readonly $: 'DecodingMediaSource' } | { readonly $: 'DecodingWebRTC' };

export type AudioDecodingConfig = { readonly bitrate: number; readonly channels: number; readonly contentType: string; readonly samplerate: number };

export type DecodingConfig = { readonly query: DecodingQuery; readonly type_: DecodingType };

export type DecodingInfo = { readonly powerEfficient: boolean; readonly smooth: boolean; readonly supported: boolean };

export type VideoDecodingConfig = { readonly bitrate: number; readonly contentType: string; readonly framerate: number; readonly height: number; readonly width: number };

