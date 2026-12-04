import { CatalogBrowser } from '@/components/product/CatalogBrowser';
import { catalogApi } from '@/lib/endpoints';
import { Author, CategoryNode, ProductSummary, Publisher } from '@/types/api.types';

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const search = typeof sp.search === 'string' ? sp.search : undefined;
  const category = typeof sp.category === 'string' ? sp.category : undefined;
  const author = typeof sp.author === 'string' ? sp.author : undefined;
  const publisher = typeof sp.publisher === 'string' ? sp.publisher : undefined;
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const inStock = sp.inStock === 'true' ? true : undefined;
  const sort =
    typeof sp.sort === 'string'
      ? (sp.sort as 'newest' | 'price_asc' | 'price_desc' | 'bestseller' | 'rating')
      : 'newest';

  const [productsRes, catsRes, authorsRes, pubsRes] = await Promise.allSettled([
    catalogApi.getProducts({
      page,
      limit: 18,
      search,
      category,
      author,
      publisher,
      minPrice,
      maxPrice,
      inStock,
      sort,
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
      title="All Products"
      subtitle="বই, শিক্ষা উপকরণ, Perfume, Chocolates, Accessories ও Gift Items"
      products={products}
      meta={meta}
      categories={categories}
      authors={authors}
      publishers={publishers}
    />
  );
}
