import { env } from '../config/env';
import { IShopSetting, ShopSetting } from '../models/ShopSetting.model';

export const getOrCreateShopSetting = async (): Promise<IShopSetting> => {
  let setting = await ShopSetting.findOne({ key: 'default' });
  if (!setting) {
    setting = await ShopSetting.create({
      key: 'default',
      shopName: env.SHOP_NAME,
      shopNameBn: env.SHOP_NAME_BN,
      address: env.SHOP_ADDRESS,
      phone: env.SHOP_PHONE,
      email: env.SHOP_EMAIL,
      facebookUrl: env.SHOP_FACEBOOK_URL,
      deliveryCharges: {
        shopPickup: env.DELIVERY_CHARGE_PICKUP,
        kushtia: env.DELIVERY_CHARGE_KUSHTIA,
        outsideKushtia: env.DELIVERY_CHARGE_OUTSIDE,
      },
      paymentAccounts: {
        bkash: {
          number: env.BKASH_NUMBER,
          accountType: 'Personal / Send Money',
          instructions: 'Send Money করে Transaction ID এবং সেন্ডার নম্বর দিন',
        },
        nagad: {
          number: env.NAGAD_NUMBER,
          accountType: 'Personal / Send Money',
          instructions: 'Send Money করে Transaction ID এবং সেন্ডার নম্বর দিন',
        },
        rocket: {
          number: env.ROCKET_NUMBER,
          accountType: 'Personal / Send Money',
          instructions: 'Send Money করে Transaction ID এবং সেন্ডার নম্বর দিন',
        },
      },
    });
  }
  return setting;
};
