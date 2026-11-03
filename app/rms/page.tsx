'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
    ShoppingBag,
    BarChart3,
    ChefHat,
    Users,
    ArrowUpRight,
    MoreHorizontal,
    TrendingUp
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import api from '@/lib/api';
import FeatureLockOverlay from '@/components/rms/FeatureLockOverlay';

// --- Types ---
interface DashboardStats {
    todaySales: number;
    totalOrders: number;
    menuItems: number;
    activeCustomers: number;
    salesGrowth: number;
    ordersGrowth: number;
}

// --- Helper: Build Weekly Chart Data from Orders ---
function buildWeeklyChartData(orders: any[]) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const result = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dayName = days[date.getDay()];
        const dayStr = date.toISOString().split('T')[0];
        const dayRevenue = orders
            .filter((o: any) => o.createdAt?.startsWith(dayStr))
            .reduce((acc: number, o: any) => acc + (o.total || 0), 0);
        result.push({ name: dayName, revenue: dayRevenue });
    }
    return result;
}

export default function RMSDashboard() {
    // 4. Fetch Restaurant Data for Header/Context
    // 1. Fetch Stats Real-time
    const { data: restaurant } = useQuery({
        queryKey: ['restaurantProfile'],
        queryFn: async () => {
            const id = localStorage.getItem('restaurantId');
            if (!id) return null;
            const res = await api.get(`/restaurants/${id}`);
            return res.data;
        }
    });

    const { data: orders = [] } = useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const id = localStorage.getItem('restaurantId');
            if (!id) return [];
            try {
                const res = await api.get('/orders');
                const allOrders = Array.isArray(res.data) ? res.data : [];
                return allOrders.filter((o: any) => o.restaurantId === id || !o.restaurantId);
            } catch { return []; }
        }
    });

    // Calculate Stats
    const today = new Date().toISOString().split('T')[0];
    const todaysOrders = orders.filter((o: any) => o.createdAt && o.createdAt.startsWith(today));
    const todaysSales = todaysOrders.reduce((acc: number, o: any) => acc + (o.total || 0), 0);
    const activeOrders = orders.filter((o: any) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    const activeOrdersList = orders.filter((o: any) => ['New Request', 'In Kitchen', 'Ready'].includes(o.status));

    const stats: DashboardStats = {
        todaySales: todaysSales,
        totalOrders: orders.length,
        menuItems: restaurant?.menu?.length || 0,
        activeCustomers: activeOrders,
        salesGrowth: 0,
        ordersGrowth: 0
    };

    // Build chart data from real orders
    const chartData = useMemo(() => buildWeeklyChartData(orders), [orders]);
    const weeklyRevenue = chartData.reduce((acc, d) => acc + d.revenue, 0);
    const hasEnoughData = orders.length >= 3;

    const handleComingSoon = (feature: string) => {
        toast.info(`${feature} is coming soon!`, { description: 'This feature is under development.' });
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">
                        Good Morning, {restaurant?.name || 'Partner'}
                    </h1>
                    <p className="text-gray-400">Here&apos;s what&apos;s happening today.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-white">Online</span>
                    </div>
                    <Link href="/rms/orders" className="bg-theme-green text-dark-bg font-bold px-6 py-2 rounded-xl hover:bg-green-400 transition-colors">
                        + New Order
                    </Link>
                </div>
            </div >

            {/* Quick Stats Grid */}
            < div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" >
                <StatCard
                    label="Today's Sales"
                    value={`€${stats.todaySales.toLocaleString()}`}
                    change={`+${stats.salesGrowth}%`}
                    icon={ShoppingBag}
                    color="green"
                />
                <StatCard
                    label="Total Orders"
                    value={stats.totalOrders}
                    change={`+${stats.ordersGrowth}%`}
                    icon={BarChart3}
                    color="orange"
                />
                <StatCard
                    label="Menu Items"
                    value={stats.menuItems}
                    icon={ChefHat}
                    color="blue"
                />
                <StatCard
                    label="Active Tables"
                    value={`${stats.activeCustomers}/12`}
                    icon={Users}
                    color="purple"
                />
            </div >

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Chart - Locked for Free */}
                <div className="lg:col-span-2 glass-panel p-6 rounded-3xl min-h-[400px] flex flex-col">
                    <FeatureLockOverlay feature="analytics" className="w-full h-full flex flex-col">
                        <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-white">Weekly Revenue</h3>
                            <p className="text-sm text-gray-400">Sales performance over last 7 days</p>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold text-white">€{weeklyRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                            {hasEnoughData && (
                                <span className="text-green-400 text-sm font-medium flex items-center justify-end gap-1">
                                    <ArrowUpRight size={14} /> Trending
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 w-full h-full min-h-[300px]">
                        {hasEnoughData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={chartData}
                                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                                >
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                    <XAxis
                                        dataKey="name"
                                        stroke="#666"
                                        tick={{ fill: '#999', fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        stroke="#666"
                                        tick={{ fill: '#999', fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(value) => `€${value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#10B981"
                                        strokeWidth={3}
                                        fillOpacity={1}
                                        fill="url(#colorRevenue)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <BarChart3 size={48} className="mb-4 opacity-50" />
                                <p className="text-lg font-medium">Not enough data yet</p>
                                <p className="text-sm">Stats will appear after you receive more orders</p>
                            </div>
                        )}
                        </div>
                    </FeatureLockOverlay>
                </div>

                {/* Recent / Quick Actions */}
                < div className="space-y-6" >
                    <div className="glass-panel p-6 rounded-3xl">
                        <h3 className="text-lg font-bold text-white mb-6">Quick Actions</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <Link href="/rms/menu">
                                <QuickActionBtn label="Add Item" icon={ChefHat} color="bg-green-500/10 text-green-400" />
                            </Link>
                            <Link href="/rms/settings">
                                <QuickActionBtn label="Upload" icon={BarChart3} color="bg-blue-500/10 text-blue-400" />
                            </Link>
                            <div onClick={() => handleComingSoon('Staff Management')} className="cursor-pointer">
                                <QuickActionBtn label="Staff" icon={Users} color="bg-orange-500/10 text-orange-400" />
                            </div>
                            <div onClick={() => handleComingSoon('Reviews')} className="cursor-pointer">
                                <QuickActionBtn label="Reviews" icon={ShoppingBag} color="bg-purple-500/10 text-purple-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel p-6 rounded-3xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-white">Live Orders</h3>
                            <button className="text-gray-400 hover:text-white">
                                <MoreHorizontal size={20} />
                            </button>
                        </div>
                        {/* Empty State / List */}
                        <div className="space-y-4">
                            {activeOrdersList.length > 0 ? (
                                activeOrdersList.map((order: any, i: number) => (
                                    <div key={i} className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/5">
                                        <div className="w-10 h-10 rounded-full bg-theme-green/20 flex items-center justify-center text-theme-green font-bold">
                                            #{i + 1}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-white font-medium text-sm">{order.orderId || `Order #${i + 1}`}</h4>
                                            <p className="text-xs text-gray-400">
                                                {order.items?.length || 0} items • €{(order.total || 0).toFixed(2)}
                                            </p>
                                        </div>
                                        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${order.status === 'New Request' ? 'bg-blue-500/20 text-blue-400' :
                                                order.status === 'In Kitchen' ? 'bg-orange-500/20 text-orange-400' :
                                                    'bg-green-500/20 text-green-400'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    <p className="text-sm">No active orders right now.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div >
            </div >
        </div >
    );
}

// --- Components ---

function StatCard({ label, value, change, icon: Icon, color }: any) {
    const colorClasses = {
        green: 'bg-green-500/20 text-green-400',
        orange: 'bg-orange-500/20 text-orange-400',
        blue: 'bg-blue-500/20 text-blue-400',
        purple: 'bg-purple-500/20 text-purple-400',
    };

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className="glass-panel p-6 rounded-3xl border border-white/5 bg-gradient-to-br from-white/5 to-white/[0.02]"
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${(colorClasses as any)[color] || 'bg-gray-500/20 text-gray-400'}`}>
                    <Icon size={24} />
                </div>
                {change && (
                    <span className="text-xs font-bold bg-green-500/20 text-green-400 px-2 py-1 rounded-lg">
                        {change}
                    </span>
                )}
            </div>
            <h3 className="text-gray-400 text-sm font-medium mb-1">{label}</h3>
            <p className="text-3xl font-bold text-white">{value}</p>
        </motion.div>
    );
}

function QuickActionBtn({ label, icon: Icon, color }: any) {
    return (
        <button className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors aspect-square">
            <div className={`p-3 rounded-full ${color}`}>
                <Icon size={24} />
            </div>
            <span className="text-sm font-medium text-gray-300">{label}</span>
        </button>
    );
}
