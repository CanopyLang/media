export const audio: (p0: MediaId, p1: ReadonlyArray<Attribute<MSG>>, p2: ReadonlyArray<Node<MSG>>) => Node<MSG>;

export const sources: (p0: ReadonlyArray<{ readonly mimeType: { readonly $: 'Just'; readonly a: string } | { readonly $: 'Nothing' }; readonly url: string }>) => ReadonlyArray<Node<MSG>>;

