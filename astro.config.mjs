import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://www.hydrocare.co.uk',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Old addresses that should keep working
  redirects: {
    // old news category and paged addresses
    '/news/category/swimming-pool-refurbishment/': '/news/?topic=swimming-pool-refurbishment',
    '/news/category/swimming-pool-maintenance/': '/news/?topic=swimming-pool-maintenance',
    '/news/category/outdoor-swimming/': '/news/?topic=outdoor-swimming',
    '/news/category/eco-friendly-swimming-pools/': '/news/?topic=eco-friendly-swimming-pools',
    '/news/category/swimming-pool-construction/': '/news/?topic=swimming-pool-construction',
    '/news/category/hydrocare-news/': '/news/?topic=hydrocare-news',
    '/news/category/pool-covers/': '/news/?topic=pool-covers',
    '/news/category/swimming-pool-survey/': '/news/?topic=swimming-pool-survey',
    '/news/category/swimming-pool-design/': '/news/?topic=swimming-pool-design',
    '/news/category/hot-tubs/': '/news/?topic=hot-tubs',
    '/news/page/2/': '/news/',
    '/news/page/3/': '/news/',
    '/news/page/4/': '/news/',
    '/news/page/5/': '/news/',
    '/shop-archive/': '/our-shop/',
    '/my-account/': '/our-shop/',
    '/news/introducing-the-hydrocare-youtube-channel/': '/',
    '/product-category/furniture/': '/our-shop/?cat=furniture',
    '/product-category/heat-pumps/': '/our-shop/?cat=heat-pumps',
    '/product-category/robot-cleaners/': '/our-shop/?cat=robot-cleaners',
    '/product-category/swim-jets/': '/our-shop/?cat=swim-jets',
  },
});
