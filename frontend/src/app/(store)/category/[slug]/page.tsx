import { CatalogBrowser } from '@/components/product/CatalogBrowser';
import { catalogApi } from '@/lib/endpoints';
import { getHybridCategoryLabel } from '@/lib/format';
import { Author, CategoryNode, ProductSummary, Publisher } from '@/types/api.types';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const author = typeof sp.author === 'string' ? sp.author : undefined;
  const publisher = typeof sp.publisher === 'string' ? sp.publisher : undefined;
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const inStock = sp.inStock === 'true' ? true : undefined;
  const sort =
    typeof sp.sort === 'string'
      ? (sp.sort as 'newest' | 'price_asc' | 'price_desc' | 'bestseller' | 'rating')
      : 'newest';

  let categoryData: { category: CategoryNode; children: CategoryNode[] } | null = null;
  try {
    const res = await catalogApi.getCategoryBySlug(slug);
    categoryData = res.data;
  } catch {
    notFound();
  }

  if (!categoryData) notFound();

  const [productsRes, catsRes, authorsRes, pubsRes] = await Promise.allSettled([
    catalogApi.getProducts({
      page,
      limit: 18,
      category: slug,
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

  const label = getHybridCategoryLabel(categoryData.category);

  return (
    <div>
      {/* Breadcrumb */}
      <div className="border-b border-neutral-100 bg-neutral-50/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3.5 py-2.5 text-xs text-neutral-600 sm:px-6">
          <Link href="/" className="hover:text-[#047857]">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#047857]">
            Shop
          </Link>
          {categoryData.category.ancestors?.map((anc) => (
            <span key={anc._id} className="inline-flex items-center gap-2">
              <span>/</span>
              <Link href={`/category/${anc.slug}`} className="hover:text-[#047857]">
                {getHybridCategoryLabel(anc)}
              </Link>
            </span>
          ))}
          <span>/</span>
          <span className="font-semibold text-[#047857]">{label}</span>
        </div>
      </div>

      <CatalogBrowser
        title={label}
        subtitle={categoryData.category.description}
        products={products}
        meta={meta}
        categories={categories}
        authors={authors}
        publishers={publishers}
        subCategories={categoryData.children}
        lockedCategorySlug={slug}
      />
    </div>
  );
}
