# Homepage examples

The clips and stills in `public/assets/work/` include public model demonstrations and a personal Muse Image gallery. Keep the model links on the homepage with their corresponding examples.

| Asset | Source |
| --- | --- |
| Muse Video 2 · The Cliff Dive | [Meta model showcase](https://dev.meta.ai/models/muse-video) · [Turn 3D into film](https://0qmoa2fpnrum45fg.public.blob.vercel-storage.com/muse-video-image-2/videos/showcase-c40-v1.mp4) |
| Muse Video 2 · The Flood, The Night Bus, Put Me in It | [Meta release post](https://research.meta.ai/blog/muse-video2-and-image2) · [The Flood](https://0qmoa2fpnrum45fg.public.blob.vercel-storage.com/muse-video-image-2/videos/showcase-s-odyssey-v1.mp4) · [Put Me in It](https://0qmoa2fpnrum45fg.public.blob.vercel-storage.com/muse-video-image-2/videos/showcase-s-pool-v1.mp4) |
| Muse Image gallery | Six original WebP files supplied by Jiaming, in the order of the Muse Image blog collection. |
| Uni-1 | [Luma launch gallery](https://lumalabs.ai/uni-1) · [Eagle](https://cdn.sanity.io/images/2ylxvaa2/production/97f67e5a2d71508ea393b791c2dce49693c30c3d-2688x1536.png) · [Torii](https://cdn.sanity.io/images/2ylxvaa2/production/ae6de95d6c87ce22bbcb62d8702a54fae2a8c611-2688x1536.png) · [Market](https://cdn.sanity.io/images/2ylxvaa2/production/82d057bd0a635531e3a463586003103dfb75c817-2688x1536.png) · [Ballerina](https://cdn.sanity.io/images/2ylxvaa2/production/76fd1e2b160bc2067cb9d4e7c122a6c201737593-2816x1584.png) · [Bridge](https://cdn.sanity.io/images/2ylxvaa2/production/9b9d4acb65670c058c15f15037c499b09542311b-2816x1584.png) · [Samurai](https://cdn.sanity.io/images/2ylxvaa2/production/63409a2b3dec4de4645e0ac2875cfe76a458ee7f-2496x1664.png) |
| Ray | [Luma Ray3.14 release](https://lumalabs.ai/news/ray3_14) · [Laundromat](https://static.cdn-luma.com/files/sanity/8795a4cb-9ace-4fd1-8322-cae5db6bf2b3.mp4) |

Each Muse Video 2 clip and its poster contain two 16∶9 frames stacked vertically, with the input on top. The draggable divider composites both views from one decoded frame. All clips are silent H.264 with WebP posters.

The hero point field is decorative. The interactive example transports a fixed sample of 720 standard normal points to a two-dimensional Gaussian mixture. It uses [DDIM](https://arxiv.org/abs/2010.02502) with an analytic denoiser and either 6 or 24 deterministic updates. The ODE reference integrates the same probability flow field with 96 explicit midpoint steps. Each method starts with the same seed. The canvas interpolates positions between computed states for playback only.
