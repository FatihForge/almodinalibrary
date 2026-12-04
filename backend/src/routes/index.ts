import { Request, Response, Router } from 'express';
import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import cartRoutes from './cart.routes';
import catalogRoutes from './catalog.routes';
import orderRoutes from './order.routes';
import storefrontRoutes from './storefront.routes';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Al-Madina Library & Shop API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);
router.use('/', catalogRoutes);
router.use('/', storefrontRoutes);

export default router;
