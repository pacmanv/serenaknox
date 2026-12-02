// Portfolio. `sk-*` images are Serena's own work (public Facebook page);
// Unsplash images are moody placeholders for categories she has not published yet.
// EXIF values are placeholders: Facebook strips metadata, so replace with real camera data.

const unsplash = (id, w = 1200, h = 1500) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

const SERENA_EXIF = {
  camera: 'Canon EOS R6',
  lens: 'RF 50mm f/1.8 STM',
  focal: '50mm',
  aperture: 'ƒ/2.0',
  shutter: '1/500s',
  iso: 'ISO 200',
};

const own = (file, w, h, rest) => ({
  src: `/photos/${file}`,
  w,
  h,
  location: 'Middle Georgia',
  author: 'Serena Knox',
  exif: SERENA_EXIF,
  ...rest,
});

const stock = (id, rest, w = 1200, h = 1500) => ({
  src: unsplash(id, w, h),
  thumb: unsplash(id, 720, Math.round((720 * h) / w)),
  w,
  h,
  author: 'Unsplash placeholder',
  ...rest,
});

export const CATEGORIES = ['All', 'Editorial', 'Portrait', 'Commercial', 'Architecture'];

export const photos = [
  own('sk-06.jpg', 472, 590, { id: 'golden-commitment', title: 'Golden Hour Commitment', category: 'Portrait', hero: true }),
  own('sk-13.jpg', 472, 590, { id: 'laughter-white', title: 'Laughter in White', category: 'Editorial', hero: true }),
  stock('photo-1603189343302-e603f7add05a', {
    id: 'silhouette', title: 'Silhouette Study', category: 'Editorial', location: 'Studio', hero: true,
    exif: { camera: 'Sony α7R IV', lens: 'FE 85mm f/1.4 GM', focal: '85mm', aperture: 'ƒ/2.8', shutter: '1/160s', iso: 'ISO 100' },
  }),
  stock('photo-1527576539890-dfa815648363', {
    id: 'axel-curves', title: 'Curvature', category: 'Architecture', location: 'Copenhagen', hero: true,
    exif: { camera: 'Fujifilm GFX 100S', lens: 'GF 32–64mm f/4', focal: '45mm', aperture: 'ƒ/8', shutter: '1/250s', iso: 'ISO 100' },
  }),
  own('sk-01.jpg', 643, 960, { id: 'lakeside', title: 'Lakeside Serenade', category: 'Portrait', hero: true }),
  own('sk-05.jpg', 443, 590, { id: 'monochrome-senior', title: "Class of '27, in Monochrome", category: 'Portrait', hero: true }),
  stock('photo-1772191399367-91ed8d95664b', {
    id: 'obsidian-elixir', title: 'Obsidian Elixir', category: 'Commercial', location: 'Studio', hero: true,
    exif: { camera: 'Canon EOS R5', lens: 'RF 100mm f/2.8 Macro', focal: '100mm', aperture: 'ƒ/11', shutter: '1/125s', iso: 'ISO 100' },
  }),
  own('sk-16.jpg', 472, 590, { id: 'southern-steps', title: 'Southern Steps', category: 'Portrait', hero: true }),
  own('sk-10.jpg', 472, 590, { id: 'coming-soon', title: 'Little One, Coming Soon', category: 'Portrait', hero: true }),
  stock('photo-1536924430914-91f9e2041b83', {
    id: 'dark-water', title: 'Dark Water', category: 'Editorial', location: 'On location', hero: true,
    exif: { camera: 'Nikon Z8', lens: 'Z 50mm f/1.2 S', focal: '50mm', aperture: 'ƒ/1.8', shutter: '1/320s', iso: 'ISO 400' },
  }),
  own('sk-15.jpg', 472, 590, { id: 'columns', title: 'Between the Columns', category: 'Editorial', hero: true }),
  own('sk-12.jpg', 472, 590, { id: 'announcement', title: 'The Announcement', category: 'Portrait', hero: true }),

  own('sk-02.jpg', 443, 590, { id: 'committed', title: 'Committed — A Senior Editorial', category: 'Editorial' }),
  stock('photo-1569525987258-6aa03a5e4926', {
    id: 'grid-facade', title: 'Grid Facade', category: 'Architecture', location: 'Urban',
    exif: { camera: 'Fujifilm GFX 100S', lens: 'GF 23mm f/4', focal: '23mm', aperture: 'ƒ/11', shutter: '1/200s', iso: 'ISO 100' },
  }, 1200, 1600),
  stock('photo-1670177257750-9b47927f68eb', {
    id: 'timepiece', title: 'Timepiece on Stone', category: 'Commercial', location: 'Studio',
    exif: { camera: 'Canon EOS R5', lens: 'RF 100mm f/2.8 Macro', focal: '100mm', aperture: 'ƒ/8', shutter: '1/160s', iso: 'ISO 100' },
  }, 1200, 1200),
  own('sk-03.jpg', 443, 590, { id: 'field-notes', title: 'Field Notes', category: 'Portrait' }),
  stock('photo-1613915617430-8ab0fd7c6baf', {
    id: 'tailored', title: 'Tailored', category: 'Editorial', location: 'Studio',
    exif: { camera: 'Sony α7R IV', lens: 'FE 85mm f/1.4 GM', focal: '85mm', aperture: 'ƒ/4', shutter: '1/200s', iso: 'ISO 100' },
  }),
  stock('photo-1551161440-88a5c5b09ba0', {
    id: 'ascent', title: 'Ascent', category: 'Architecture', location: 'Urban',
    exif: { camera: 'Leica Q3', lens: 'Summilux 28mm f/1.7', focal: '28mm', aperture: 'ƒ/8', shutter: '1/500s', iso: 'ISO 100' },
  }, 1200, 1700),
  own('sk-04.jpg', 443, 590, { id: 'diptych', title: 'Senior Diptych', category: 'Editorial' }),
  stock('photo-1771762013405-ad64577dfc55', {
    id: 'smoke-charcoal', title: 'Smoke & Charcoal', category: 'Commercial', location: 'Studio',
    exif: { camera: 'Canon EOS R5', lens: 'RF 85mm f/1.2L', focal: '85mm', aperture: 'ƒ/5.6', shutter: '1/125s', iso: 'ISO 200' },
  }, 1200, 1400),
  own('sk-11.jpg', 472, 590, { id: 'announcement-story', title: 'Announcement, a Story', category: 'Editorial' }),
  stock('photo-1565371557106-c2abcc6fb36a', {
    id: 'concrete', title: 'Concrete Hours', category: 'Architecture', location: 'Urban',
    exif: { camera: 'Fujifilm GFX 100S', lens: 'GF 45mm f/2.8', focal: '45mm', aperture: 'ƒ/8', shutter: '1/320s', iso: 'ISO 100' },
  }, 1200, 1500),
  stock('photo-1774682060997-f8959850a7d4', {
    id: 'glass-cloth', title: 'Glass on Cloth', category: 'Commercial', location: 'Studio',
    exif: { camera: 'Canon EOS R5', lens: 'RF 100mm f/2.8 Macro', focal: '100mm', aperture: 'ƒ/11', shutter: '1/125s', iso: 'ISO 100' },
  }, 1200, 1500),
  stock('photo-1587115924362-622c3fa065bd', {
    id: 'black-coat', title: 'The Black Coat', category: 'Editorial', location: 'On location',
    exif: { camera: 'Sony α7R IV', lens: 'FE 35mm f/1.4 GM', focal: '35mm', aperture: 'ƒ/2', shutter: '1/250s', iso: 'ISO 200' },
  }),
];

// The hero (3D ring on desktop, carousel on phones) features only Serena's own work.
export const heroPhotos = photos.filter((p) => p.hero && p.author === 'Serena Knox');
