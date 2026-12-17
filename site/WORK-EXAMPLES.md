# Homepage examples

The clips and stills in `public/assets/work/` are compressed previews of public model demonstrations. Keep the model links on the homepage with their corresponding examples.

| Asset | Source |
| --- | --- |
| Muse Video 2 | [Meta model showcase](https://dev.meta.ai/models/muse-video) · [Turn 3D into film](https://0qmoa2fpnrum45fg.public.blob.vercel-storage.com/muse-video-image-2/videos/showcase-c40-v1.mp4) |
| Muse Image 2 | [Meta model gallery](https://dev.meta.ai/models/muse-image) · [Deadvlei](https://0qmoa2fpnrum45fg.public.blob.vercel-storage.com/muse-video-image-2/g/gallery-04-deadvlei-v1.jpg) |
| Uni-1 | [Luma launch gallery](https://lumalabs.ai/uni-1) · [Eagle](https://cdn.sanity.io/images/2ylxvaa2/production/97f67e5a2d71508ea393b791c2dce49693c30c3d-2688x1536.png) |
| Ray | [Luma Ray3.14 release](https://lumalabs.ai/news/ray3_14) · [Laundromat](https://static.cdn-luma.com/files/sanity/8795a4cb-9ace-4fd1-8322-cae5db6bf2b3.mp4) |

The Muse Video 2 file and its poster contain two 16∶9 frames stacked vertically, with the input on top. The draggable divider composites both views from one decoded frame. Both clips are silent H.264 with WebP posters.

The hero point field is decorative. The interactive example transports a fixed sample of 720 standard normal points to a two-dimensional Gaussian mixture. It uses [DDIM](https://arxiv.org/abs/2010.02502) with an analytic denoiser and either 6 or 24 deterministic updates. The ODE reference integrates the same probability flow field with 96 explicit midpoint steps. Each method starts with the same seed. The canvas interpolates positions between computed states for playback only.
