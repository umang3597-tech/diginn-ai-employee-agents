'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
    Plus,
    Search,
    MoreVertical,
    Edit,
    Trash2,
    Image as ImageIcon,
    Loader2,
    Upload,
    FileSpreadsheet,
    X,
    Check
} from 'lucide-react';
import api from '@/lib/api';
import { parseMenuFile, ParsedMenuItem } from '@/lib/parseMenuFile';

// --- Types ---
interface MenuItem {
    _id?: string;
    id?: string;
    name: string;
    description: string;
    price: number;
    category: string;
    imageUrl?: string;
    inStock: boolean;
    isAvailable?: boolean;
}

// --- Mock Data ---


export default function MenuManagement() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Fetch Menu Data
    const { data: menuItems = [], isLoading } = useQuery({
        queryKey: ['menuItems'],
        queryFn: async () => {
            const restaurantId = localStorage.getItem('restaurantId');
            if (!restaurantId) {
                console.warn("No restaurant ID found");
                return [];
            }

            try {
                const res = await api.get(`/restaurants/${restaurantId}`);
                return res.data.menu || [];
            } catch (e) {
                console.error("Failed to fetch menu:", e);
                return [];
            }
        }
    });

    const categories: string[] = ['All', ...Array.from(new Set(menuItems.map((i: MenuItem) => i.category)) as Set<string>)];

    const filteredItems = menuItems.filter((item: MenuItem) => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Mutations
    const queryClient = useQueryClient();

    // CREATE: Add new menu item
    const createItemMutation = useMutation({
        mutationFn: async (itemData: Omit<MenuItem, '_id' | 'id'>) => {
            const restaurantId = localStorage.getItem('restaurantId');
            if (!restaurantId) throw new Error('Restaurant ID not found');

            const res = await api.post('/menu', {
                ...itemData,
                restaurantId
            });
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            setIsModalOpen(false);
            setEditingItem(null);
            toast.success('Menu item added successfully!');
        },
        onError: (error: any) => {
            console.error('Create failed:', error);
            toast.error(error.response?.data?.message || 'Failed to add item');
        }
    });

    // UPDATE: Edit existing menu item
    const updateItemMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<MenuItem> }) => {
            const res = await api.put(`/menu/${id}`, data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            setIsModalOpen(false);
            setEditingItem(null);
            toast.success('Menu item updated!');
        },
        onError: (error: any) => {
            console.error('Update failed:', error);
            toast.error(error.response?.data?.message || 'Failed to update item');
        }
    });

    // DELETE: Remove menu item
    const deleteItemMutation = useMutation({
        mutationFn: async (id: string) => {
            await api.delete(`/menu/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            toast.success('Menu item deleted!');
        },
        onError: (error: any) => {
            console.error('Delete failed:', error);
            toast.error(error.response?.data?.message || 'Failed to delete item');
        }
    });

    // TOGGLE AVAILABILITY: Toggle sold out / in stock
    const toggleAvailabilityMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await api.put(`/menu/${id}/availability`);
            return res.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['menuItems'] });
            toast.success(data.message || 'Availability updated!');
        },
        onError: (error: any) => {
            console.error('Toggle availability failed:', error);
            toast.error(error.response?.data?.message || 'Failed to update availability');
        }
    });

    const handleSaveItem = async (formData: any) => {
        if (editingItem && (editingItem._id || editingItem.id)) {
            // Update existing item
            const itemId = editingItem._id || editingItem.id;
            updateItemMutation.mutate({ id: itemId!, data: formData });
        } else {
            // Create new item
            createItemMutation.mutate({ ...formData, inStock: true });
        }
    };

    const handleDeleteItem = (id: string) => {
        if (confirm("Are you sure you want to delete this item?")) {
            deleteItemMutation.mutate(id);
        }
    };

    const handleToggleStock = (item: MenuItem) => {
        const itemId = item._id || item.id;
        if (itemId) {
            toggleAvailabilityMutation.mutate(itemId);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Menu Management</h1>
                    <p className="text-gray-400">Manage your dishes and availability</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
                        className="bg-theme-green text-dark-bg font-bold px-4 py-2 rounded-xl hover:bg-green-400 transition-colors flex items-center gap-2"
                    >
                        <Plus size={20} /> Add New Item
                    </button>
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold px-4 py-2 rounded-xl hover:bg-blue-500/30 transition-colors flex items-center gap-2"
                    >
                        <Upload size={20} /> Upload Menu
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${selectedCategory === cat
                                ? 'bg-theme-green text-dark-bg'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search items..."
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-theme-green"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Menu List */}
            {isLoading ? (
                <div className="text-center py-20 text-gray-500">Loading menu...</div>
            ) : filteredItems.length === 0 ? (
                <div className="text-center py-20 text-gray-500">No items found. Add your first dish!</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredItems.map((item: MenuItem) => (
                        <MenuCard
                            key={item._id || item.id}
                            item={item}
                            onEdit={() => {
                                setEditingItem(item);
                                setIsModalOpen(true);
                            }}
                            onDelete={() => { const id = item._id || item.id; if (id) handleDeleteItem(id); }}
                            onToggleStock={() => handleToggleStock(item)}
                        />
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <MenuModal
                        item={editingItem}
                        onClose={() => setIsModalOpen(false)}
                        onSave={handleSaveItem}
                        isLoading={createItemMutation.isPending || updateItemMutation.isPending}
                    />
                )}
            </AnimatePresence>

            {/* Upload Modal */}
            <AnimatePresence>
                {isUploadModalOpen && (
                    <UploadModal
                        onClose={() => setIsUploadModalOpen(false)}
                        onImport={async (items) => {
                            const restaurantId = localStorage.getItem('restaurantId');
                            if (!restaurantId) {
                                toast.error('Restaurant ID not found');
                                return;
                            }

                            try {
                                // Create all items via API
                                await Promise.all(items.map(item =>
                                    api.post('/menu', {
                                        ...item,
                                        inStock: true,
                                        restaurantId
                                    })
                                ));
                                queryClient.invalidateQueries({ queryKey: ['menuItems'] });
                                toast.success(`Imported ${items.length} menu items!`);
                                setIsUploadModalOpen(false);
                            } catch (error) {
                                console.error('Bulk import failed:', error);
                                toast.error('Failed to import some items');
                            }
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

function MenuModal({ item, onClose, onSave, isLoading }: { item: MenuItem | null, onClose: () => void, onSave: (data: any) => void, isLoading: boolean }) {
    const [formData, setFormData] = useState({
        name: item?.name || '',
        description: item?.description || '',
        price: item?.price || '',
        category: item?.category || 'Mains',
        imageUrl: item?.imageUrl || ''
    });

    const categories = ['Starters', 'Mains', 'Desserts', 'Drinks', 'Sides'];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            price: Number(formData.price)
        });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-theme-dark border border-white/10 rounded-2xl p-6 w-full max-w-md"
            >
                <h2 className="text-xl font-bold text-white mb-4">{item ? 'Edit Item' : 'Add New Item'}</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm text-gray-400 block mb-1">Name</label>
                        <input
                            required
                            type="text"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 block mb-1">Description</label>
                        <textarea
                            required
                            rows={2}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green resize-none"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-400 block mb-1">Price (€)</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 block mb-1">Category</label>
                            <select
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                            >
                                {categories.map(c => <option key={c} value={c} className="bg-dark-bg">{c}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 block mb-1">Image URL (Optional)</label>
                        <input
                            type="text"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-theme-green"
                            value={formData.imageUrl}
                            onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-gray-400 hover:bg-white/5">Cancel</button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="bg-theme-green text-dark-bg font-bold px-6 py-2 rounded-xl hover:bg-green-400 transition-colors flex items-center gap-2"
                        >
                            {isLoading && <Loader2 size={16} className="animate-spin" />}
                            Save Item
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    )
}

function MenuCard({ item, onEdit, onDelete, onToggleStock }: { item: MenuItem, onEdit: () => void, onDelete: () => void, onToggleStock?: () => void }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`glass-panel p-4 rounded-2xl group relative overflow-hidden ${!item.inStock ? 'opacity-70' : ''}`}
        >
            {/* Image Area */}
            <div className="h-40 rounded-xl bg-white/5 mb-4 overflow-hidden relative">
                {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-500">
                        <ImageIcon size={32} />
                    </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2 right-2">
                    <button
                        onClick={onToggleStock}
                        className={`px-2 py-1 rounded-lg text-xs font-bold backdrop-blur-md border transition-colors cursor-pointer ${(item.isAvailable ?? item.inStock)
                            ? 'bg-green-500/20 border-green-500/30 text-green-400 hover:bg-green-500/30'
                            : 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30'
                            }`}>
                        {(item.isAvailable ?? item.inStock) ? 'In Stock' : 'Sold Out'}
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="text-lg font-bold text-white mb-1 group-hover:text-theme-green transition-colors">{item.name}</h3>
                    <span className="text-xs text-gray-400 bg-white/10 px-2 py-0.5 rounded">{item.category}</span>
                </div>
                <span className="text-xl font-bold text-white">€{item.price.toFixed(2)}</span>
            </div>

            <p className="text-sm text-gray-400 mb-4 line-clamp-2">{item.description}</p>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={onEdit}
                    className="flex items-center justify-center gap-2 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium transition-colors"
                >
                    <Edit size={16} /> Edit
                </button>
                <button
                    onClick={onDelete}
                    className="flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium transition-colors"
                >
                    <Trash2 size={16} /> Delete
                </button>
            </div>
        </motion.div>
    );
}

function UploadModal({ onClose, onImport }: { onClose: () => void, onImport: (items: ParsedMenuItem[]) => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [parsedItems, setParsedItems] = useState<ParsedMenuItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = async (selectedFile: File) => {
        setFile(selectedFile);
        setError('');
        setIsLoading(true);

        try {
            const items = await parseMenuFile(selectedFile);
            setParsedItems(items);
        } catch (err: any) {
            setError(err.message || 'Failed to parse file');
            setParsedItems([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) handleFileChange(droppedFile);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-theme-dark border border-white/10 rounded-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-white">Upload Menu (Excel)</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {/* Drop Zone */}
                {!file && (
                    <div
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${isDragging ? 'border-theme-green bg-theme-green/10' : 'border-white/20 hover:border-white/40'
                            }`}
                    >
                        <FileSpreadsheet size={48} className="mx-auto mb-4 text-gray-400" />
                        <p className="text-white mb-2">Drag and drop your Excel file here</p>
                        <p className="text-gray-400 text-sm mb-4">Supported formats: .xlsx, .xls</p>
                        <label className="bg-theme-green text-dark-bg font-bold px-4 py-2 rounded-xl cursor-pointer hover:bg-green-400 transition-colors">
                            Browse Files
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                className="hidden"
                                onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                            />
                        </label>
                        <p className="text-gray-500 text-xs mt-4">
                            Expected columns: Name, Description, Price, Category
                        </p>
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="text-center py-8">
                        <Loader2 size={32} className="animate-spin mx-auto text-theme-green mb-2" />
                        <p className="text-gray-400">Parsing file...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400">
                        {error}
                        <button onClick={() => { setFile(null); setError(''); }} className="ml-4 underline">
                            Try again
                        </button>
                    </div>
                )}

                {/* Preview Table */}
                {parsedItems.length > 0 && !isLoading && (
                    <>
                        <div className="flex justify-between items-center mb-3">
                            <p className="text-gray-400">
                                Found <span className="text-white font-bold">{parsedItems.length}</span> items
                            </p>
                            <button onClick={() => { setFile(null); setParsedItems([]); }} className="text-sm text-gray-400 hover:text-white">
                                Choose different file
                            </button>
                        </div>
                        <div className="overflow-auto flex-1 border border-white/10 rounded-xl">
                            <table className="w-full text-sm">
                                <thead className="bg-white/5 sticky top-0">
                                    <tr>
                                        <th className="text-left p-3 text-gray-400">Name</th>
                                        <th className="text-left p-3 text-gray-400">Category</th>
                                        <th className="text-right p-3 text-gray-400">Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {parsedItems.slice(0, 20).map((item, i) => (
                                        <tr key={i} className="border-t border-white/5">
                                            <td className="p-3 text-white">{item.name}</td>
                                            <td className="p-3 text-gray-400">{item.category}</td>
                                            <td className="p-3 text-right text-white">€{item.price.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {parsedItems.length > 20 && (
                                        <tr className="border-t border-white/5">
                                            <td colSpan={3} className="p-3 text-center text-gray-500">
                                                ... and {parsedItems.length - 20} more items
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-white/10">
                            <button onClick={onClose} className="px-4 py-2 rounded-xl text-gray-400 hover:bg-white/5">
                                Cancel
                            </button>
                            <button
                                onClick={() => onImport(parsedItems)}
                                className="bg-theme-green text-dark-bg font-bold px-6 py-2 rounded-xl hover:bg-green-400 transition-colors flex items-center gap-2"
                            >
                                <Check size={20} /> Import {parsedItems.length} Items
                            </button>
                        </div>
                    </>
                )}
            </motion.div>
        </div>
    );
}
