export const addCue: (p0: MediaId, p1: TrackIndex, p2: { readonly endTime: number; readonly settings: { readonly $: 'Just'; readonly a: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } } } | { readonly $: 'Nothing' }; readonly startTime: number; readonly text: string }) => Task<Error, void>;

export const addTrack: (p0: MediaId, p1: TrackKind, p2: string, p3: string) => Task<Error, TrackIndex>;

export const clearCueChangeHandler: (p0: MediaId, p1: TrackIndex) => Cmd<MSG>;

export const cue: (p0: number, p1: number, p2: string) => { readonly endTime: number; readonly settings: { readonly $: 'Just'; readonly a: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } } } | { readonly $: 'Nothing' }; readonly startTime: number; readonly text: string };

export const cueWith: (p0: number, p1: number, p2: string, p3: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } }) => { readonly endTime: number; readonly settings: { readonly $: 'Just'; readonly a: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } } } | { readonly $: 'Nothing' }; readonly startTime: number; readonly text: string };

export const defaultCueSettings: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } };

export const getActiveCues: (p0: MediaId, p1: TrackIndex) => Task<Error, ReadonlyArray<{ readonly endTime: number; readonly settings: { readonly $: 'Just'; readonly a: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } } } | { readonly $: 'Nothing' }; readonly startTime: number; readonly text: string }>>;

export const getTrackCount: (p0: MediaId) => Task<Error, number>;

export const listTracks: (p0: MediaId) => Task<Error, ReadonlyArray<{ readonly index: TrackIndex; readonly kind: TrackKind; readonly label: string; readonly language: string; readonly mode: TrackMode }>>;

export const removeCue: (p0: MediaId, p1: TrackIndex, p2: number) => Task<Error, void>;

export const setCueChangeHandler: (p0: MediaId, p1: TrackIndex, p2: MSG) => Cmd<MSG>;

export const setTrackMode: (p0: MediaId, p1: TrackIndex, p2: TrackMode) => Task<Error, void>;

export const track: (p0: { readonly isDefault: boolean; readonly kind: TrackKind; readonly label: string; readonly src: string; readonly srclang: string }) => Node<MSG>;

export const trackKindToString: (p0: TrackKind) => string;

export const trackModeToString: (p0: TrackMode) => string;

export type CueAlign = { readonly $: 'AlignStart' } | { readonly $: 'AlignCenter' } | { readonly $: 'AlignEnd' } | { readonly $: 'AlignLeft' } | { readonly $: 'AlignRight' };

export type CueLine = { readonly $: 'LineAuto' } | { readonly $: 'LineNumber'; readonly a: number };

export type LineAlign = { readonly $: 'LineStart' } | { readonly $: 'LineCenter' } | { readonly $: 'LineEnd' };

export type PositionAlign = { readonly $: 'PositionAuto' } | { readonly $: 'PositionLineLeft' } | { readonly $: 'PositionCenter' } | { readonly $: 'PositionLineRight' };

export type TrackIndex = { readonly $: 'TrackIndex'; readonly a: number };

export type TrackKind = { readonly $: 'Subtitles' } | { readonly $: 'Captions' } | { readonly $: 'Descriptions' } | { readonly $: 'Chapters' } | { readonly $: 'Metadata' };

export type TrackMode = { readonly $: 'Disabled' } | { readonly $: 'Hidden' } | { readonly $: 'Showing' };

export type WritingDirection = { readonly $: 'Horizontal' } | { readonly $: 'VerticalGrowingRight' } | { readonly $: 'VerticalGrowingLeft' };

export type Cue = { readonly endTime: number; readonly settings: { readonly $: 'Just'; readonly a: { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } } } | { readonly $: 'Nothing' }; readonly startTime: number; readonly text: string };

export type CueSettings = { readonly align: CueAlign; readonly line: CueLine; readonly lineAlign: LineAlign; readonly pauseOnExit: boolean; readonly position: { readonly $: 'Just'; readonly a: number } | { readonly $: 'Nothing' }; readonly positionAlign: PositionAlign; readonly size: number; readonly snapToLines: boolean; readonly vertical: { readonly $: 'Just'; readonly a: WritingDirection } | { readonly $: 'Nothing' } };

export type TrackConfig = { readonly isDefault: boolean; readonly kind: TrackKind; readonly label: string; readonly src: string; readonly srclang: string };

export type TrackInfo = { readonly index: TrackIndex; readonly kind: TrackKind; readonly label: string; readonly language: string; readonly mode: TrackMode };

