
export interface MonthlyData {
  month: string;
  monthAr: string;
  openTrench: number;
  tunnelJacking: number;
  preStressed: number;
  specialPieces: number;
  total: number;
}

export const monthlyData: MonthlyData[] = [
  { month: 'Jan', monthAr: 'يناير', openTrench: 531, tunnelJacking: 484, preStressed: 456, specialPieces: 7, total: 1478 },
  { month: 'Feb', monthAr: 'فبراير', openTrench: 446, tunnelJacking: 435, preStressed: 686, specialPieces: 6, total: 1573 },
  { month: 'Mar', monthAr: 'مارس', openTrench: 388, tunnelJacking: 474, preStressed: 593, specialPieces: 0, total: 1455 },
  { month: 'Apr', monthAr: 'أبريل', openTrench: 225, tunnelJacking: 228, preStressed: 422, specialPieces: 7, total: 882 },
  { month: 'May', monthAr: 'مايو', openTrench: 563, tunnelJacking: 413, preStressed: 255, specialPieces: 26, total: 1257 },
  { month: 'Jun', monthAr: 'يونيو', openTrench: 566, tunnelJacking: 312, preStressed: 386, specialPieces: 10, total: 1274 },
  { month: 'Jul', monthAr: 'يوليو', openTrench: 565, tunnelJacking: 177, preStressed: 496, specialPieces: 17, total: 1255 },
  { month: 'Aug', monthAr: 'أغسطس', openTrench: 484, tunnelJacking: 422, preStressed: 1082, specialPieces: 23, total: 2011 },
  { month: 'Sep', monthAr: 'سبتمبر', openTrench: 174, tunnelJacking: 336, preStressed: 1080, specialPieces: 25, total: 1615 },
  { month: 'Oct', monthAr: 'أكتوبر', openTrench: 460, tunnelJacking: 207, preStressed: 1129, specialPieces: 32, total: 1828 },
  { month: 'Nov', monthAr: 'نوفمبر', openTrench: 582, tunnelJacking: 300, preStressed: 1089, specialPieces: 50, total: 2021 },
  { month: 'Dec', monthAr: 'ديسمبر', openTrench: 952, tunnelJacking: 387, preStressed: 828, specialPieces: 30, total: 2197 },
];

export const initialClients = [
  { id: 1, name: 'أوراسكوم (حفر مكشوف)', percent: 18, pipes: 1079, color: '#2563eb' },
  { id: 2, name: 'حسن علام (حفر مكشوف)', percent: 17, pipes: 1004, color: '#60a5fa' },
  { id: 3, name: 'ديا جرام للمقاولات (حفر مكشوف)', percent: 8, pipes: 445, color: '#93c5fd' },
  { id: 4, name: 'أرو المتحدة (سابقة الإجهاد)', percent: 22, pipes: 1843, color: '#db2777' },
  { id: 5, name: 'الرشاد للمقاولات (سابقة الإجهاد)', percent: 19, pipes: 1573, color: '#f472b6' },
  { id: 6, name: 'أحمد زاهي (سابقة الإجهاد)', percent: 13, pipes: 1073, color: '#fbcfe8' },
  { id: 7, name: 'السويدي (دفع نفقي)', percent: 34.7, pipes: 1408, color: '#1e40af' },
];

export const productionByType = [
  { name: 'حفر مكشوف', value: 5936, color: '#1e40af' }, // Blue 800
  { name: 'دفع نفقي', value: 4175, color: '#db2777' }, // Pink 600
  { name: 'سابقة الإجهاد', value: 8502, color: '#be185d' }, // Pink 700
  { name: 'قطع خاصة', value: 233, color: '#9333ea' }, // Purple 600 (to differentiate slightly)
];

export const statistics = {
  totalProduction: 18846,
  dailyAverage: 64,
  workingDays: 293,
  projectsCount: 84,
  clientsCount: {
    total: 33, // for the main section mentioned 33 companies but page 2 mentioned increase to 61 since 2021. The main 2023 client list has 33 for OT.
    byGroup: [
      { type: 'حفر مكشوف', clients: 33 },
      { type: 'دفع نفقي', clients: 28 },
      { type: 'سابقة الإجهاد', clients: 19 },
      { type: 'قطع خاصة', clients: 20 },
    ]
  }
};
