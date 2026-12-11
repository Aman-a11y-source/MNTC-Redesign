/** Path of the small 3D texture made by `npm run textures` for an image in /public. */
export const texUrl = (src: string) => encodeURI(`/tex${src}`.replace(/\.(png|jpe?g)$/i, ".webp"));
