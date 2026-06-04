/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  LayoutDashboard, Construction, BarChart3, Database, Users, 
  Calendar, Zap, TrendingUp, Info, ChevronRight, Menu, Edit3, 
  Download, Printer, Code, Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useReactToPrint } from 'react-to-print';
import { toPng } from 'html-to-image';
import { monthlyData as initialMonthlyData, statistics as initialStats, initialClients } from './data';

const COLORS = {
  blue: '#1e40af',
  bamby: '#db2777',
  pink: '#f472b6',
  purple: '#9333ea',
  gray: '#64748b'
};

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [data, setData] = useState(initialMonthlyData);
  const [stats, setStats] = useState(initialStats);
  const [clients, setClients] = useState(initialClients);
  
  const componentRef = useRef<HTMLDivElement>(null);

  // Recalculate totals based on edited data
  const { totalProduction, productionByType } = useMemo(() => {
    let openTrench = 0, tunnelJacking = 0, preStressed = 0, specialPieces = 0;
    
    data.forEach(m => {
      openTrench += Number(m.openTrench);
      tunnelJacking += Number(m.tunnelJacking);
      preStressed += Number(m.preStressed);
      specialPieces += Number(m.specialPieces);
    });

    const total = openTrench + tunnelJacking + preStressed + specialPieces;

    return {
      totalProduction: total,
      productionByType: [
        { name: 'حفر مكشوف', value: openTrench, color: COLORS.blue },
        { name: 'دفع نفقي', value: tunnelJacking, color: COLORS.bamby },
        { name: 'سابقة الإجهاد', value: preStressed, color: COLORS.pink },
        { name: 'قطع خاصة', value: specialPieces, color: COLORS.purple },
      ]
    };
  }, [data]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'تقرير_إنتاج_عثمان_2023',
    onAfterPrint: () => console.log('Successfully printed')
  });

  const exportHTML = () => {
    if (!componentRef.current) return;
    
    const content = componentRef.current.innerHTML;
    // Basic HTML envelope with CDN for Tailwind so it looks somewhat similar when exported
    const htmlExport = `
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>تقرير الجودة والإنتاج</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; background-color: #f8fafc; color: #0f172a; padding: 2rem; }
        </style>
      </head>
      <body>
        ${content}
      </body>
      </html>
    `;
    
    const blob = new Blob([htmlExport], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'production-report.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportImage = async () => {
    if (!componentRef.current) return;
    try {
      const dataUrl = await toPng(componentRef.current, { backgroundColor: '#f8fafc' });
      const link = document.createElement('a');
      link.download = 'production-report.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDataChange = (index: number, field: string, value: string) => {
    const newData = [...data];
    const numValue = parseInt(value) || 0;
    newData[index] = { ...newData[index], [field]: numValue };
    
    // Update daily total for that month
    newData[index].total = 
      newData[index].openTrench + 
      newData[index].tunnelJacking + 
      newData[index].preStressed + 
      newData[index].specialPieces;
      
    setData(newData);
  };

  const formatNumber = (num: number) => new Intl.NumberFormat('ar-EG').format(num);

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'trends', label: 'اتجاهات الإنتاج', icon: TrendingUp },
    { id: 'distribution', label: 'توزيع الأصناف', icon: BarChart3 },
    { id: 'clients', label: 'العملاء والمشاريع', icon: Users },
    { id: 'edit', label: 'تعديل البيانات', icon: Edit3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row" dir="rtl">
      {/* Sidebar - hidden when printing */}
      <aside 
        className={`fixed inset-y-0 right-0 z-50 w-64 bg-white border-l border-slate-200 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 no-print ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}
      >
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-blue-800 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              OG
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">مجموعة عثمان</h1>
              <p className="text-xs text-slate-500">مصنع المواسير الخرسانية</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-800 text-white shadow-lg shadow-blue-200' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100 space-y-3">
            <button 
              onClick={() => handlePrint()}
              className="w-full bg-blue-50 text-blue-800 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-100 transition-colors"
            >
              <Printer size={18} />
              تصدير PDF
            </button>
            <button 
              onClick={exportHTML}
              className="w-full bg-slate-100 text-slate-700 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
            >
              <Code size={18} />
              تصدير HTML
            </button>
            <button 
              onClick={exportImage}
              className="w-full bg-teal-50 text-teal-700 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-teal-100 transition-colors"
            >
              <ImageIcon size={18} />
              تصدير صورة
            </button>
            <div className="bg-pink-50 rounded-2xl p-4 border border-pink-100 mt-4">
              <p className="text-xs text-pink-600 font-bold mb-1 uppercase tracking-wider">تقرير ديناميكي</p>
              <p className="text-sm text-pink-800 leading-relaxed font-medium">
                إجمالي الإنتاج الحالي: {formatNumber(totalProduction)} وحدة.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto bg-slate-50 relative p-4 md:p-8 print-content">
        <header className="flex items-center justify-between mb-8 no-print">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">داش بورد الإنتاج</h2>
            <p className="text-slate-500 mt-1">البيانات الحية - {tabs.find(t => t.id === activeTab)?.label}</p>
          </div>
          <button 
            className="md:hidden p-2 bg-white rounded-lg shadow-sm text-slate-600"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Exportable Area wrapper */}
        <div ref={componentRef} className="print-content bg-slate-50 w-full rounded-2xl">
          <AnimatePresence mode="wait">
            
            {activeTab === 'edit' ? (
              <motion.div 
                key="edit"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8 no-print"
              >
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-blue-100 p-3 rounded-xl text-blue-800">
                      <Edit3 size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-800">تعديل بيانات الإنتاج الشهرية</h3>
                      <p className="text-sm text-slate-500">قم بتحديث الأرقام وسينعكس ذلك فوراً على كافة الرسوم البيانية والإجماليات.</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="bg-slate-100/50 text-slate-600 text-sm">
                          <th className="p-4 font-bold border-b border-slate-200">الشهر</th>
                          <th className="p-4 font-bold border-b border-slate-200">حفر مكشوف</th>
                          <th className="p-4 font-bold border-b border-slate-200">دفع نفقي</th>
                          <th className="p-4 font-bold border-b border-slate-200">سابقة الإجهاد</th>
                          <th className="p-4 font-bold border-b border-slate-200">قطع خاصة</th>
                          <th className="p-4 font-bold border-b border-slate-200">الإجمالي</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="p-4 font-bold text-slate-700">{row.monthAr}</td>
                            <td className="p-2">
                              <input 
                                type="number" 
                                className="w-full p-2 border border-slate-200 rounded-lg text-center focus:ring-2 focus:ring-blue-500 outline-none"
                                value={row.openTrench}
                                onChange={(e) => handleDataChange(idx, 'openTrench', e.target.value)}
                              />
                            </td>
                            <td className="p-2">
                              <input 
                                type="number" 
                                className="w-full p-2 border border-slate-200 rounded-lg text-center focus:ring-2 focus:ring-pink-500 outline-none"
                                value={row.tunnelJacking}
                                onChange={(e) => handleDataChange(idx, 'tunnelJacking', e.target.value)}
                              />
                            </td>
                            <td className="p-2">
                              <input 
                                type="number" 
                                className="w-full p-2 border border-slate-200 rounded-lg text-center focus:ring-2 focus:ring-pink-600 outline-none"
                                value={row.preStressed}
                                onChange={(e) => handleDataChange(idx, 'preStressed', e.target.value)}
                              />
                            </td>
                            <td className="p-2">
                              <input 
                                type="number" 
                                className="w-full p-2 border border-slate-200 rounded-lg text-center focus:ring-2 focus:ring-purple-500 outline-none"
                                value={row.specialPieces}
                                onChange={(e) => handleDataChange(idx, 'specialPieces', e.target.value)}
                              />
                            </td>
                            <td className="p-4 font-bold text-blue-800 text-center bg-blue-50/30 rounded-l-lg">
                              {formatNumber(row.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 mb-6">إعدادات الإحصائيات العامة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-2">أيام العمل الفعلية</label>
                      <input 
                        type="number" 
                        value={stats.workingDays} 
                        onChange={(e) => setStats({...stats, workingDays: parseInt(e.target.value) || 0})}
                        className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-2">عدد المشاريع</label>
                      <input 
                        type="number" 
                        value={stats.projectsCount} 
                        onChange={(e) => setStats({...stats, projectsCount: parseInt(e.target.value) || 0})}
                        className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-sans"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 mt-8">
                  <h3 className="text-xl font-bold text-slate-800 mb-6">تعديل بيانات كبار العملاء</h3>
                  <div className="space-y-4">
                    {clients.map((client, idx) => (
                      <div key={client.id} className="flex gap-4 items-center bg-slate-50 p-4 rounded-xl">
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: client.color }}></div>
                        <input 
                          type="text" 
                          value={client.name}
                          onChange={(e) => {
                            const newClients = [...clients];
                            newClients[idx].name = e.target.value;
                            setClients(newClients);
                          }}
                          className="flex-1 p-2 border border-slate-200 rounded-lg outline-none font-sans"
                        />
                        <div className="w-24">
                          <label className="text-xs text-slate-500 block mb-1">النسبة %</label>
                          <input 
                            type="number" 
                            step="0.1"
                            value={client.percent}
                            onChange={(e) => {
                              const newClients = [...clients];
                              newClients[idx].percent = parseFloat(e.target.value) || 0;
                              setClients(newClients);
                            }}
                            className="w-full p-2 border border-slate-200 rounded-lg outline-none font-sans text-left"
                            dir="ltr"
                          />
                        </div>
                        <div className="w-24">
                          <label className="text-xs text-slate-500 block mb-1">الوحدات</label>
                          <input 
                            type="number" 
                            value={client.pipes}
                            onChange={(e) => {
                              const newClients = [...clients];
                              newClients[idx].pipes = parseInt(e.target.value) || 0;
                              setClients(newClients);
                            }}
                            className="w-full p-2 border border-slate-200 rounded-lg outline-none font-sans text-left"
                            dir="ltr"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : null}

            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                {/* Printable Header - Visible mostly during print or if desired */}
                <div className="hidden print:block mb-8 pb-4 border-b-2 border-blue-900">
                  <h1 className="text-3xl font-black text-blue-900">تقرير الإنتاج السنوي - الإدارة الهندسية</h1>
                  <p className="text-slate-600 font-medium">مجموعة عثمان - مصنع المواسير الخرسانية | التحديث الأخير: {new Date().toLocaleDateString('ar-EG')}</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'إجمالي الإنتاج', value: formatNumber(totalProduction), icon: Database, color: 'bg-blue-600' },
                    { label: 'متوسط الإنتاج اليومي', value: formatNumber(Math.round(totalProduction / (stats.workingDays || 1))), icon: Zap, color: 'bg-pink-600' },
                    { label: 'أيام العمل', value: formatNumber(stats.workingDays), icon: Calendar, color: 'bg-blue-800' },
                    { label: 'إجمالي المشاريع', value: formatNumber(stats.projectsCount), icon: LayoutDashboard, color: 'bg-pink-700' },
                  ].map((stat, i) => (
                    <motion.div 
                      key={i}
                      whileHover={{ translateY: -5 }}
                      className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between page-break-inside-avoid"
                    >
                      <div>
                        <p className="text-slate-500 text-sm mb-1 font-bold">{stat.label}</p>
                        <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{stat.value}</h3>
                      </div>
                      <div className={`${stat.color} w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-inner`}>
                        <stat.icon size={24} />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Main Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Main Trends Chart */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 page-break-inside-avoid">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="font-bold text-lg text-slate-800">معدلات الإنتاج الشهرية</h3>
                      <div className="flex gap-2">
                         <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">وحدة</span>
                      </div>
                    </div>
                    <div className="h-[350px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                          <defs>
                            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1e40af" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#1e40af" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="monthAr" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 12 }} 
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 12 }} 
                          />
                          <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="total" 
                            stroke="#1e40af" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#colorTotal)" 
                            name="إجمالي الإنتاج"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Categories Pie */}
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 page-break-inside-avoid">
                     <h3 className="font-bold text-lg text-slate-800 mb-4">نسب الأصناف المنتجة</h3>
                     <div className="h-[250px] flex flex-col items-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={productionByType}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            nameKey="name"
                          >
                            {productionByType.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="grid grid-cols-2 gap-3 w-full mt-2">
                        {productionByType.map((item, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="text-xs text-slate-600 font-bold whitespace-nowrap">{item.name}</span>
                          </div>
                        ))}
                      </div>
                     </div>
                  </div>
                </div>

                {/* Bottom Quick Look */}
                <div className="bg-gradient-to-l from-blue-900 to-blue-800 rounded-3xl p-8 text-white relative overflow-hidden page-break-inside-avoid">
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-2">ملخص النطاق الزمني</h3>
                      <p className="text-blue-100 opacity-80">تم التحديث على البيانات الحية ومزامنة النسب والإجماليات.</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('trends')}
                      className="no-print bg-white text-blue-900 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 w-fit hover:bg-slate-50 transition-colors shadow-lg"
                    >
                      عرض التفاصيل
                      <ChevronRight size={20} className="rotate-180" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'trends' && (
              <motion.div 
                key="trends"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 page-break-inside-avoid">
                  <h3 className="font-bold text-lg text-slate-800 mb-8">مقارنة الإنتاج التفصيلي حسب النوع</h3>
                  <div className="h-[450px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="monthAr" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#64748b', fontSize: 12 }} 
                          dy={10}
                        />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '16px', border: 'none' }} />
                        <Legend verticalAlign="top" height={36} iconType="circle" />
                        <Bar dataKey="openTrench" name="حفر مكشوف" fill={COLORS.blue} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="tunnelJacking" name="دفع نفقي" fill={COLORS.pink} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="preStressed" name="سابق الإجهاد" fill={COLORS.bamby} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="specialPieces" name="قطع خاصة" fill={COLORS.purple} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 page-break-inside-avoid">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <TrendingUp className="text-pink-600" size={20} />
                      أعلى شهور الإنتاج
                    </h4>
                    <div className="space-y-4">
                      {[...data].sort((a, b) => b.total - a.total).slice(0, 5).map((d, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                          <span className="font-medium text-slate-700">{d.monthAr}</span>
                          <span className="font-bold text-blue-800">{formatNumber(d.total)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <Info className="text-blue-600" size={20} />
                      ملخص تفصيلي
                    </h4>
                    <p className="text-slate-600 leading-relaxed text-sm">
                      يعكس هذا الرسم البياني التوازن الإنتاجي والديناميكية لقطاعات المصنع. يمكنك تعديل البيانات من خلال تبويب (تعديل البيانات) وسينعكس ذلك على الرسوم والمؤشرات فوراً.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'distribution' && (
              <motion.div 
                key="distribution"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 page-break-inside-avoid">
                  {productionByType.map((type, i) => (
                    <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 group">
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h3 className="text-xl font-bold text-slate-800 mb-1">{type.name}</h3>
                          <p className="text-slate-500 text-sm">إجمالي الوصلات والمواسير</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: type.color }}>
                          <Construction size={24} />
                        </div>
                      </div>
                      <div className="flex items-end gap-3 mb-8">
                        <span className="text-4xl font-black text-slate-800">{formatNumber(type.value)}</span>
                        <span className="text-slate-400 mb-1">وحدة منتجة</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(type.value / totalProduction) * 100}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: type.color }}
                        />
                      </div>
                      <p className="text-right text-xs font-bold mt-2" style={{ color: type.color }}>
                        {totalProduction > 0 ? ((type.value / totalProduction) * 100).toFixed(1) : 0}% من الإجمالي
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'clients' && (
              <motion.div 
                key="clients"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8 page-break-inside-avoid"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-8 border-b border-slate-50">
                      <h3 className="font-bold text-lg text-slate-800">قائمة أكبر العملاء شريكاً للإنتاج</h3>
                    </div>
                    <div className="p-0 overflow-x-auto">
                      <table className="w-full text-right min-w-[600px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 text-sm uppercase font-bold tracking-wider">
                            <th className="px-6 py-4">اسم الشركة</th>
                            <th className="px-6 py-4">النسبة</th>
                            <th className="px-6 py-4">التوريد/الاستحواذ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {clients.map((client, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-5 font-bold text-slate-800">{client.name}</td>
                              <td className="px-6 py-5 text-slate-600">{client.percent}%</td>
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-3">
                                  <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden w-24 border border-slate-200/50">
                                    <div className="h-full" style={{ width: `${client.percent}%`, backgroundColor: client.color }} />
                                  </div>
                                  <span className="text-slate-800 font-medium text-sm">{formatNumber(client.pipes)}</span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                      <h3 className="font-bold text-slate-800 mb-6">إحصائيات الشراكة</h3>
                      <div className="space-y-6">
                        {stats.clientsCount.byGroup.map((g, i) => (
                          <div key={i}>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-slate-500 font-bold">{g.type}</span>
                              <span className="font-bold text-slate-800">{g.clients} عميل</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(g.clients / 35) * 100}%` }}
                                className="h-full bg-blue-600"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-pink-600 p-8 rounded-3xl text-white">
                      <Users size={32} className="mb-4 opacity-80" />
                      <h4 className="text-3xl font-bold mb-1">{stats.projectsCount}</h4>
                      <p className="text-pink-100 text-sm">مشروعاً تم تنفيذها بنجاح عبر مختلف أنحاء الجمهورية.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
