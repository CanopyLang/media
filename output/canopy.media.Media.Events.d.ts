export const onAbort: (p0: MSG) => Attribute<MSG>;

export const onCanPlay: (p0: MSG) => Attribute<MSG>;

export const onCanPlayThrough: (p0: MSG) => Attribute<MSG>;

export const onDurationChange: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onEmptied: (p0: MSG) => Attribute<MSG>;

export const onEnded: (p0: MSG) => Attribute<MSG>;

export const onError: (p0: (p0: Error) => MSG) => Attribute<MSG>;

export const onLoadStart: (p0: MSG) => Attribute<MSG>;

export const onLoadedData: (p0: MSG) => Attribute<MSG>;

export const onLoadedMetadata: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onPause: (p0: MSG) => Attribute<MSG>;

export const onPlay: (p0: MSG) => Attribute<MSG>;

export const onPlaying: (p0: MSG) => Attribute<MSG>;

export const onProgress: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onRateChange: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onSeeked: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onSeeking: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onStalled: (p0: MSG) => Attribute<MSG>;

export const onSuspend: (p0: MSG) => Attribute<MSG>;

export const onTimeUpdate: (p0: (p0: number) => MSG) => Attribute<MSG>;

export const onVolumeChange: (p0: (p0: number, p1: boolean) => MSG) => Attribute<MSG>;

export const onWaiting: (p0: MSG) => Attribute<MSG>;

