import { Order } from '../models/Order.model';
import { Product } from '../models/Product.model';
import { User } from '../models/User.model';

export const getAdminDashboardStats = async () => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    activeProducts,
    totalCustomers,
    totalOrders,
    todayOrders,
    revenueAgg,
    statusBreakdownAgg,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          verifiedRevenue: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'verified'] }, '$totalAmount', 0] },
          },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Product.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    })
      .select('title titleBn slug stock lowStockThreshold productType')
      .sort({ stock: 1 })
      .limit(15)
      .lean(),
    Order.find()
      .select('orderNumber customerInfo.name customerInfo.phone totalAmount orderStatus paymentStatus createdAt')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
  ]);

  const statusBreakdown = statusBreakdownAgg.reduce<Record<string, number>>((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  return {
    counts: {
      totalProducts,
      activeProducts,
      totalCustomers,
      totalOrders,
      todayOrders,
    },
    revenue: {
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      verifiedRevenue: revenueAgg[0]?.verifiedRevenue || 0,
    },
    statusBreakdown,
    lowStockProducts,
    recentOrders,
  };
};
