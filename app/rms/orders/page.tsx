'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock,
    CheckCircle2,
    ChefHat,
    MoreHorizontal,
    Search,
    Filter,
    Plus,
    X
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'sonner';
import { parseValidationErrors, isValidationError, getValidationDetails } from '@/lib/parseValidationErrors';
import { useRateLimit } from '@/hooks/useRateLimit';

// --- Types ---
type OrderStatus = 'New Request' | 'In Kitchen' | 'Ready' | 'Delivered';

interface OrderItem {
    name: string;
    quantity: number;
}

interface Order {
    _id?: string;
    id?: string; // MongoDB _id
    orderId: string; // Readable #1023
    customer: string;
    items: OrderItem[];
    total: number;
    status: OrderStatus;
    platform: 'UberEats' | 'DoorDash' | 'Website' | 'In-Store';
    createdAt: string;
    timeAgo: string;
}

// --- Mock Data ---
const MOCK_ORDERS: Order[] = [
    {
        id: '1',
        orderId: '#5521',
        customer: 'Alice W.',
        items: [{ name: 'Dragon Roll', quantity: 2 }, { name: 'Edamame', quantity: 1 }],
        total: 34.50,
        status: 'New Request',
        platform: 'UberEats',
        createdAt: new Date().toISOString(),
        timeAgo: '2m'
    },
    {
        id: '2',
        orderId: '#5522',
        customer: 'Mark S.',
        items: [{ name: 'Spicy Ramen', quantity: 1 }],
        total: 18.25,
        status: 'New Request',
        platform: 'DoorDash',
        createdAt: new Date().toISOString(),
        timeAgo: '5m'
    },
    {
        id: '3',
        orderId: '#5518',
        customer: 'Sarah J.',
        items: [{ name: 'Beef Sliders', quantity: 4 }, { name: 'Truffle Fries', quantity: 2 }],
        total: 42.00,
        status: 'In Kitchen',
        platform: 'Website',
        createdAt: new Date().toISOString(),
        timeAgo: '22m'
    },
    {
        id: '4',
        orderId: '#5515',
        customer: 'Driver: Arriving',
        items: [{ name: 'Caesar Salad', quantity: 1 }, { name: 'Grilled Salmon', quantity: 1 }],
        total: 32.00,
        status: 'Ready',
        platform: 'UberEats',
        createdAt: new Date().toISOString(),
        timeAgo: '45m'
    },
];

export default function OrderManagement() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Fetch Orders
    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: async () => {
            const restaurantId = localStorage.getItem('restaurantId');
            if (!restaurantId) return [];
            try {
                // Fetch relevant orders. 
                // If backend returns all, we filter by restaurantId.
                const res = await api.get('/orders');

                // Safety check: Filter by restaurantId if returned orders include it
                const allOrders = Array.isArray(res.data) ? res.data : [];
                return allOrders.filter((o: any) => o.restaurantId === restaurantId || !o.restaurantId);
            } catch (error) {
                console.error("Failed to fetch orders:", error);
                return [];
            }
        },
        refetchInterval: 10000 // Poll every 10s for new orders
    });

    // Mutation for Status Change
    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
            // Optimistically return. Use PATCH or PUT
            return await api.patch(`/orders/${id}/status`, { status });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
        },
        onError: (err) => {
            console.error("Failed to update status", err);
            alert("Failed to update status. Check backend connection.");
        }
    });

    const handleStatusUpdate = (id: string, newStatus: OrderStatus) => {
        updateStatusMutation.mutate({ id, status: newStatus });
    };

    const filterOrders = (status: OrderStatus) => {
        return orders.filter((o: Order) => o.status === status);
    };

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-white">Order Management</h1>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-theme-green text-dark-bg font-bold px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-green-400 transition-colors text-sm"
                    >
                        <Plus size={18} /> New Order
                    </button>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search order #, customer..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-theme-green"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10">
                        <Filter size={20} />
                    </button>
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-2 rounded-xl">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium text-white">All Systems Online</span>
                    </div>
                </div>
            </div>

            {/* Kanban Board */}
            <div className="flex-1 overflow-x-auto">
                <div className="flex gap-6 min-w-[1000px] h-full pb-4">
                    <KanbanColumn
                        title="New Request"
                        count={filterOrders('New Request').length}
                        color="blue"
                    >
                        {filterOrders('New Request').map((order: Order) => (
                            <OrderCard
                                key={order._id || order.id}
                                order={order}
                                onAction={() => handleStatusUpdate(order._id || order.id!, 'In Kitchen')}
                                actionLabel="Confirm"
                                actionColor="bg-theme-green text-dark-bg hover:bg-green-400"
                            />
                        ))}
                    </KanbanColumn>

                    <KanbanColumn
                        title="In Kitchen"
                        count={filterOrders('In Kitchen').length}
                        color="orange"
                    >
                        {filterOrders('In Kitchen').map((order: Order) => (
                            <OrderCard
                                key={order._id || order.id}
                                order={order}
                                onAction={() => handleStatusUpdate(order._id || order.id!, 'Ready')}
                                actionLabel="Mark Ready"
                                actionColor="bg-white/10 text-white hover:bg-white/20"
                            />
                        ))}
                    </KanbanColumn>


                    <KanbanColumn
                        title="Ready for Driver"
                        count={filterOrders('Ready').length}
                        color="green"
                    >
                        {filterOrders('Ready').map((order: Order) => (
                            <OrderCard
                                key={order._id || order.id}
                                order={order}
                                onAction={() => handleStatusUpdate(order._id || order.id!, 'Delivered')}
                                actionLabel="Hand Over"
                                actionColor="bg-white/5 text-gray-400 hover:text-white"
                                isReady
                            />
                        ))}
                    </KanbanColumn>
                </div>
            </div>

            {/* Manual Order Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <AddOrderModal
                        onClose={() => setIsModalOpen(false)}
                        onSuccess={() => {
                            setIsModalOpen(false);
                            queryClient.invalidateQueries({ queryKey: ['orders'] });
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

// --- Sub-components ---

function KanbanColumn({ title, count, color, children }: any) {
    const colors = {
        blue: 'text-blue-400',
        orange: 'text-orange-400',
        green: 'text-green-400',
    };

    return (
        <div className="flex-1 flex flex-col glass-panel rounded-2xl bg-white/[0.02] border border-white/5 h-full">
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5 rounded-t-2xl">
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full bg-current ${(colors as any)[color]}`}></div>
                    <h3 className="font-bold text-white">{title}</h3>
                </div>
                <span className="bg-white/10 text-white text-xs font-bold px-2 py-1 rounded-lg">{count}</span>
            </div>
            <div className="p-4 flex-1 overflow-y-auto space-y-4">
                {children}
            </div>
        </div>
    );
}

function OrderCard({ order, onAction, actionLabel, actionColor, isReady }: any) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl border ${isReady ? 'bg-theme-green/10 border-theme-green/20' : 'bg-white/5 border-white/10'}`}
        >
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-white">{order.orderId}</span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-white/10 text-gray-300 border border-white/5">
                        {order.platform}
                    </span>
                </div>
                {order.status === 'New Request' && (
                    <span className="text-xs font-bold text-blue-400 bg-blue-500/20 px-2 py-1 rounded">NEW</span>
                )}
                {isReady && (
                    <span className="text-xs font-bold text-green-400 bg-green-500/20 px-2 py-1 rounded">READY</span>
                )}
            </div>

            <p className="text-gray-400 text-sm mb-3">Customer: <span className="text-white">{order.customer}</span></p>

            <div className="space-y-2 mb-4 border-t border-b border-white/5 py-3">
                {order.items.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-300">
                            <span className="w-5 h-5 flex items-center justify-center bg-white/10 rounded text-xs font-bold text-white">{item.quantity}x</span>
                            {item.name}
                        </span>
                    </div>
                ))}
            </div>

            <div className="flex justify-between items-center pt-1">
                <span className="text-xl font-bold text-white">€{order.total.toFixed(2)}</span>
                <button
                    onClick={onAction}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${actionColor}`}
                >
                    {actionLabel}
                </button>
            </div>

            <div className="pt-3 text-xs text-gray-500 flex justify-end items-center gap-1">
                <Clock size={12} /> {order.timeAgo}
            </div>
        </motion.div>
    );
}

function AddOrderModal({ onClose, onSuccess }: any) {
    const [customer, setCustomer] = useState('');
    const [items, setItems] = useState([{ menuId: '', name: '', quantity: 1, price: 0 }]);
    const [total, setTotal] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    // Rate limit tracking for orders endpoint
    const { isLimited, remainingSeconds } = useRateLimit('/orders');

    // Fetch Menu for Dropdown
    const { data: menuItems = [] } = useQuery({
        queryKey: ['restaurantMenu'],
        queryFn: async () => {
            const id = localStorage.getItem('restaurantId');
            if (!id) return [];
            try {
                const res = await api.get(`/restaurants/${id}`);
                const menu = res.data.menu || [];
                return menu.map((item: any) => ({
                    menuId: item._id || item.id,
                    name: item.name,
                    price: item.price,
                    isAvailable: item.inStock !== false && item.isAvailable !== false
                }));
            } catch { return []; }
        }
    });

    const addItem = () => setItems([...items, { menuId: '', name: '', quantity: 1, price: 0 }]);
    const updateItem = (index: number, field: string, value: any) => {
        const newItems = [...items];
        const item = newItems[index];

        if (field === 'name') {
            const selectedMenuItem = menuItems.find((m: any) => m.name === value);
            item.name = value;
            item.menuId = selectedMenuItem?.menuId || '';
            item.price = selectedMenuItem ? selectedMenuItem.price : 0;
        } else {
            (item as any)[field] = value;
        }

        setItems(newItems);

        // Auto-calculate total
        const newTotal = newItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
        setTotal(newTotal.toFixed(2));

        // Clear items error when user makes changes
        if (fieldErrors.items) {
            setFieldErrors(prev => ({ ...prev, items: '' }));
        }
    };
    const removeItem = (index: number) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFieldErrors({});
        try {
            const restaurantId = localStorage.getItem('restaurantId');
            const newOrder = {
                restaurantId,
                customerName: customer,
                orderType: 'in-store',
                items: items.map(item => ({
                    menuId: item.menuId || undefined,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity
                })),
                totalAmount: parseFloat(total) || 0,
                status: 'New Request'
            };

            await api.post('/orders', newOrder);
            toast.success('Order created successfully!');
            onSuccess();
        } catch (error: any) {
            // Handle validation errors with field-level display
            if (isValidationError(error)) {
                const details = getValidationDetails(error);
                const errors = parseValidationErrors(details);
                setFieldErrors(errors);
            } else {
                const errorMsg = error.response?.data?.message || 'Failed to create order';
                console.error("Failed to create order", error);
                toast.error(errorMsg);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
            <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                className="bg-dark-bg border border-white/10 rounded-2xl w-full max-w-md p-6 overflow-hidden relative"
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">New In-Store Order</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Customer Name</label>
                        <input
                            required
                            type="text"
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                            placeholder="e.g. Table 5 or John Doe"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm text-gray-400">Items</label>
                        {items.map((item, i) => (
                            <div key={i} className="flex gap-2">
                                <div className="flex-1 relative">
                                    <select
                                        required
                                        value={item.name}
                                        onChange={(e) => updateItem(i, 'name', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-theme-green text-sm appearance-none"
                                    >
                                        <option value="" disabled>Select Item</option>
                                        {menuItems.map((m: any, idx: number) => (
                                            <option
                                                key={idx}
                                                value={m.name}
                                                className="bg-dark-bg"
                                                disabled={!m.isAvailable}
                                            >
                                                {m.name} (€{m.price}){!m.isAvailable ? ' - SOLD OUT' : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                        ▼
                                    </div>
                                </div>
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => updateItem(i, 'quantity', parseInt(e.target.value))}
                                    className="w-16 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-theme-green text-sm text-center"
                                />
                                {items.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeItem(i)}
                                        className="text-gray-500 hover:text-red-400 px-1"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={addItem}
                            className="text-xs text-theme-green font-bold hover:underline flex items-center gap-1"
                        >
                            <Plus size={14} /> Add Another Item
                        </button>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Total Amount (€)</label>
                        <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={total}
                            onChange={(e) => setTotal(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                            placeholder="0.00"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting || isLimited}
                        className={`w-full font-bold py-3 rounded-xl mt-4 transition-colors disabled:opacity-50 ${isLimited ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-theme-green text-dark-bg hover:bg-green-400'}`}
                    >
                        {isLimited ? `Wait ${remainingSeconds}s` : isSubmitting ? 'Creating...' : 'Create Order'}
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
}
