import { CatalogBrowser } from '@/components/product/CatalogBrowser';
import { catalogApi } from '@/lib/endpoints';
import { Author, CategoryNode, ProductSummary, Publisher } from '@/types/api.types';

export const dynamic = 'force-dynamic';

export default async function NewArrivalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const category = typeof sp.category === 'string' ? sp.category : undefined;
  const inStock = sp.inStock === 'true' ? true : undefined;
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const [productsRes, catsRes, authorsRes, pubsRes] = await Promise.allSettled([
    catalogApi.getProducts({
      page,
      limit: 18,
      category,
      inStock,
      minPrice,
      maxPrice,
      sort: 'newest',
    }),
    catalogApi.getCategoryTree(),
    catalogApi.getAuthors(),
    catalogApi.getPublishers(),
  ]);

  const products: ProductSummary[] =
    productsRes.status === 'fulfilled' ? productsRes.value.data || [] : [];
  const meta = productsRes.status === 'fulfilled' ? productsRes.value.meta : undefined;
  const categories: CategoryNode[] =
    catsRes.status === 'fulfilled' ? catsRes.value.data || [] : [];
  const authors: Author[] = authorsRes.status === 'fulfilled' ? authorsRes.value.data || [] : [];
  const publishers: Publisher[] =
    pubsRes.status === 'fulfilled' ? pubsRes.value.data || [] : [];

  return (
    <CatalogBrowser
      title="New Arrivals · নতুন কালেকশন"
      subtitle="সদ্য যোগ হওয়া বই ও লাইফস্টাইল কালেকশন"
      products={products}
      meta={meta}
      categories={categories}
      authors={authors}
      publishers={publishers}
      defaultSort="newest"
    />
  );
}
