import { ProductDetailView } from '@/components/product/ProductDetailView';
import { catalogApi } from '@/lib/endpoints';
import { Product, ProductSummary, Review } from '@/types/api.types';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let data: { product: Product; relatedProducts: ProductSummary[] } | null = null;
  try {
    const res = await catalogApi.getProductBySlug(slug);
    data = res.data;
  } catch {
    notFound();
  }

  if (!data?.product) notFound();

  let reviews: Review[] = [];
  try {
    const revRes = await catalogApi.getProductReviews(data.product._id);
    reviews = revRes.data || [];
  } catch {
    reviews = [];
  }

  return (
    <ProductDetailView
      product={data.product}
      relatedProducts={data.relatedProducts || []}
      initialReviews={reviews}
    />
  );
}
