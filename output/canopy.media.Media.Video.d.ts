export const disablePictureInPicture: (p0: boolean) => Attribute<MSG>;

export const enterPictureInPicture: (p0: MediaId) => Task<Error, { readonly height: number; readonly width: number }>;

export const exitFullscreen: Cmd<MSG>;

export const exitPictureInPicture: Task<Error, void>;

export const fullscreenElement: Task<Never, { readonly $: 'Just'; readonly a: MediaId } | { readonly $: 'Nothing' }>;

export const height: (p0: number) => Attribute<MSG>;

export const isFullscreen: Task<Never, boolean>;

export const isFullscreenAvailable: Task<Never, boolean>;

export const isPictureInPictureSupported: Task<Never, boolean>;

export const navigationUIToString: (p0: NavigationUI) => string;

export const onEnterPictureInPicture: (p0: MSG) => Attribute<MSG>;

export const onFullscreenChange: (p0: MSG) => Attribute<MSG>;

export const onFullscreenError: (p0: MSG) => Attribute<MSG>;

export const onLeavePictureInPicture: (p0: MSG) => Attribute<MSG>;

export const onResize: (p0: (p0: number, p1: number) => MSG) => Attribute<MSG>;

export const pictureInPictureElement: Task<Never, { readonly $: 'Just'; readonly a: MediaId } | { readonly $: 'Nothing' }>;

export const playsInline: (p0: boolean) => Attribute<MSG>;

export const poster: (p0: string) => Attribute<MSG>;

export const requestFullscreen: (p0: MediaId) => Cmd<MSG>;

export const requestFullscreenWith: (p0: MediaId, p1: NavigationUI) => Cmd<MSG>;

export const sources: (p0: ReadonlyArray<{ readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string }>) => ReadonlyArray<Node<MSG>>;

export const video: (p0: MediaId, p1: ReadonlyArray<Attribute<MSG>>, p2: ReadonlyArray<Node<MSG>>) => Node<MSG>;

export const width: (p0: number) => Attribute<MSG>;

export type NavigationUI = { readonly $: 'ShowNavigation' } | { readonly $: 'HideNavigation' } | { readonly $: 'AutoNavigation' };

export type PictureInPictureWindow = { readonly height: number; readonly width: number };

