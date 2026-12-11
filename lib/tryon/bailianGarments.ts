// Canonical seven-garment configuration for the Bailian try-on flow.
// Images are the original product assets under /garments; do not replace them.

export type BailianGarmentId =
  | 'nike-black-tee'
  | 'nike-white-long-sleeve'
  | 'adidas-yellow-jacket'
  | 'adidas-black-track-pants'
  | 'nike-navy-shorts'
  | 'ivory-knit-sweater'
  | 'light-blue-jeans';

export type BailianGarment = {
  id: BailianGarmentId;
  name: string;
  brand: 'Nike' | 'Adidas';
  imagePath: string;
  category: 'top' | 'bottom';
  carbonId: 'tshirt' | 'longsleeve' | 'coat' | 'trousers' | 'shorts' | 'wool' | 'jeans';
  displayOrder: number;
  description: string;
};

export const BAILIAN_GARMENTS: readonly BailianGarment[] = [
  { id: 'nike-black-tee', name: '耐克黑色短袖', brand: 'Nike', imagePath: '/garments/tshirt.png', category: 'top', carbonId: 'tshirt', displayOrder: 1, description: '黑色短袖 T 恤 / 上装' },
  { id: 'nike-white-long-sleeve', name: '耐克白色长袖', brand: 'Nike', imagePath: '/garments/longsleeve.png', category: 'top', carbonId: 'longsleeve', displayOrder: 2, description: '白色长袖上衣 / 上装' },
  { id: 'adidas-yellow-jacket', name: '阿迪达斯黄色外套', brand: 'Adidas', imagePath: '/garments/jacket.png', category: 'top', carbonId: 'coat', displayOrder: 3, description: '黄色连帽外套 / 上装' },
  { id: 'adidas-black-track-pants', name: '阿迪达斯黑色长裤', brand: 'Adidas', imagePath: '/garments/trousers.png', category: 'bottom', carbonId: 'trousers', displayOrder: 4, description: '黑色运动长裤 / 下装' },
  { id: 'nike-navy-shorts', name: '耐克深蓝色短裤', brand: 'Nike', imagePath: '/garments/shorts.png', category: 'bottom', carbonId: 'shorts', displayOrder: 5, description: '深蓝色运动短裤 / 下装' },
  { id: 'ivory-knit-sweater', name: '米白色羊毛衫', brand: 'Adidas', imagePath: '/garments/sweater.png', category: 'top', carbonId: 'wool', displayOrder: 6, description: '米白针织衫 / 上装' },
  { id: 'light-blue-jeans', name: '浅蓝色牛仔裤', brand: 'Nike', imagePath: '/garments/jeans.png', category: 'bottom', carbonId: 'jeans', displayOrder: 7, description: '浅蓝牛仔长裤 / 下装' },
] as const;

export function getBailianGarment(id: string): BailianGarment | undefined {
  return BAILIAN_GARMENTS.find(item => item.id === id);
}

export function isBailianGarmentId(id: string): id is BailianGarmentId {
  return BAILIAN_GARMENTS.some(item => item.id === id);
}
