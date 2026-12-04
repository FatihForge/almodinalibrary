import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { StoreProviders } from '@/components/layout/StoreProviders';
import { catalogApi, storefrontApi } from '@/lib/endpoints';
import { CategoryNode, ShopSettings } from '@/types/api.types';

export const dynamic = 'force-dynamic';

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let categories: CategoryNode[] = [];
  let settings: ShopSettings | null = null;

  try {
    const [catRes, setRes] = await Promise.all([
      catalogApi.getCategoryTree(),
      storefrontApi.getPublicSettings(),
    ]);
    categories = catRes.data || [];
    settings = setRes.data || null;
  } catch {
    // Graceful fallback if backend is offline
  }

  return (
    <StoreProviders whatsappPhone={settings?.phone}>
      <div className="flex min-h-screen flex-col">
        <Header categories={categories} settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </div>
    </StoreProviders>
  );
}
