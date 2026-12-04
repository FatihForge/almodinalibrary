import { CategoryStrip } from '@/components/home/CategoryStrip';
import { HeritageStoryBand } from '@/components/home/HeritageStoryBand';
import { HeroMotionSection } from '@/components/home/HeroMotionSection';
import { ProductSection } from '@/components/home/ProductSection';
import { TrustStrip } from '@/components/home/TrustStrip';
import { catalogApi, storefrontApi } from '@/lib/endpoints';
import { Banner, CategoryNode, ProductSummary } from '@/types/api.types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [bannersRes, categoriesRes, newArrivalsRes, bestsellersRes, booksRes, atorRes] =
    await Promise.allSettled([
      storefrontApi.getBanners('hero'),
      catalogApi.getCategoryTree(),
      catalogApi.getProducts({ sort: 'newest', limit: 8 }),
      catalogApi.getProducts({ sort: 'bestseller', limit: 8 }),
      catalogApi.getProducts({ productType: 'book', limit: 8 }),
      catalogApi.getProducts({ category: 'perfume', limit: 8 }),
    ]);

  const banners: Banner[] =
    bannersRes.status === 'fulfilled' ? bannersRes.value.data || [] : [];
  const categories: CategoryNode[] =
    categoriesRes.status === 'fulfilled' ? categoriesRes.value.data || [] : [];
  const newArrivals: ProductSummary[] =
    newArrivalsRes.status === 'fulfilled' ? newArrivalsRes.value.data || [] : [];
  const bestsellers: ProductSummary[] =
    bestsellersRes.status === 'fulfilled' ? bestsellersRes.value.data || [] : [];
  const books: ProductSummary[] =
    booksRes.status === 'fulfilled' ? booksRes.value.data || [] : [];
  const atorItems: ProductSummary[] =
    atorRes.status === 'fulfilled' ? atorRes.value.data || [] : [];

  return (
    <div className="bg-white">
      {/* Full-Bleed Photographic Atmospheric Hero */}
      <HeroMotionSection banners={banners} />

      {/* Category Medallion Strip + New Arrivals */}
      <div className="mx-auto max-w-7xl space-y-12 px-3.5 py-9 sm:px-6 sm:py-12">
        <CategoryStrip categories={categories} />

        <ProductSection
          kicker="Freshly Added"
          title="নতুন কালেকশন"
          viewAllHref="/new-arrivals"
          products={newArrivals}
        />
      </div>

      {/* Layered Editorial Brand Showcase Band */}
      <HeritageStoryBand />

      {/* Sand-Gold Delivery Band & Curated Catalog Shelves */}
      <div className="mx-auto max-w-7xl space-y-12 px-3.5 py-9 sm:px-6 sm:py-12">
        <TrustStrip />

        {bestsellers.length > 0 && (
          <ProductSection
            kicker="Best Sellers"
            title="জনপ্রিয় বই ও পণ্য"
            viewAllHref="/shop?sort=bestseller"
            products={bestsellers}
          />
        )}

        {books.length > 0 && (
          <ProductSection
            kicker="Islamic, Academic & General"
            title="বইয়ের সংগ্রহ"
            viewAllHref="/category/books"
            products={books}
          />
        )}

        {atorItems.length > 0 && (
          <ProductSection
            kicker="Men's, Women's, Ator, Oil & Decant"
            title="Perfume Collection"
            viewAllHref="/category/perfume"
            products={atorItems}
          />
        )}
      </div>
    </div>
  );
}
