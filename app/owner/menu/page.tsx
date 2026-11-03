'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type Experience = {
    id: string;
    name: string;
    description: string;
    category: string;
    price: number;
    currency: string;
    capacity: number;
    duration: string;
    image: string;
    active: boolean;
};

const CATEGORIES = [
    'Restaurant',
    'Theatre',
    'Adventure',
    'Sports & Games',
    'Festival',
    'Music & Concerts',
    'Other',
];

const EMPTY_FORM = {
    name: '',
    description: '',
    category: 'Adventure',
    price: '0',
    capacity: '10',
    duration: '1 hour',
    image: '',
};

export default function MenuPage() {
    const [items, setItems] = useState<Experience[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);

    const loadExperiences = useCallback(async () => {
        try {
            setError('');
            const response = await fetch('/api/experiences', {
                cache: 'no-store',
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not load experiences.');
            }

            setItems(data.experiences || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not load experiences.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadExperiences();
    }, [loadExperiences]);

    const openAddModal = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setError('');
        setModalOpen(true);
    };

    const openEditModal = (item: Experience) => {
        setEditingId(item.id);
        setForm({
            name: item.name,
            description: item.description,
            category: item.category,
            price: String(item.price),
            capacity: String(item.capacity),
            duration: item.duration,
            image: item.image || '',
        });
        setError('');
        setModalOpen(true);
    };

    const saveExperience = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError('');

            const payload = {
                ...(editingId ? { action: 'update', id: editingId } : { action: 'create' }),
                ...form,
                price: Number(form.price),
                capacity: Number(form.capacity),
            };

            const response = await fetch('/api/experiences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not save experience.');
            }

            setModalOpen(false);
            setEditingId(null);
            setForm(EMPTY_FORM);
            await loadExperiences();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not save experience.');
        } finally {
            setSaving(false);
        }
    };

    const deleteExperience = async (id: string) => {
        if (!window.confirm('Delete this experience? This cannot be undone.')) return;

        try {
            setError('');
            const response = await fetch('/api/experiences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', id }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not delete experience.');
            }

            setItems((current) => current.filter((item) => item.id !== id));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not delete experience.');
        }
    };

    const toggleActive = async (item: Experience) => {
        try {
            setError('');
            const response = await fetch('/api/experiences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update',
                    id: item.id,
                    active: !item.active,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not update experience.');
            }

            setItems((current) =>
                current.map((entry) => entry.id === item.id ? data.experience : entry)
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not update experience.');
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Experiences & Activities
                    </h1>
                    <p className="text-gray-400">
                        Create and manage everything customers can discover and book on Diginn.
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                        {items.length} experience{items.length !== 1 ? 's' : ''} listed
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="glass-button px-6 py-3 rounded-xl font-semibold flex items-center gap-2"
                >
                    <span>+</span> Add Experience
                </button>
            </header>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="glass-panel p-8 rounded-2xl text-center text-gray-400">
                    Loading experiences...
                </div>
            ) : items.length === 0 ? (
                <div className="glass-panel p-12 rounded-2xl text-center">
                    <div className="text-4xl mb-4">🎟️</div>
                    <h2 className="text-white text-xl font-bold mb-2">
                        No experiences yet
                    </h2>
                    <p className="text-gray-400 mb-6">
                        Add your first restaurant, activity, show, sports session or event.
                    </p>
                    <button
                        onClick={openAddModal}
                        className="glass-button px-6 py-3 rounded-xl font-semibold"
                    >
                        + Create your first experience
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-panel p-4 rounded-2xl"
                        >
                            <div className="relative h-44 w-full mb-4 rounded-xl overflow-hidden bg-gray-800">
                                {item.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-5xl">
                                        🎟️
                                    </div>
                                )}

                                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end gap-2">
                                    <span className="text-white font-bold text-lg bg-black/60 px-2 py-1 rounded-lg">
                                        €{item.price.toFixed(2)}
                                    </span>
                                    <span className="text-xs bg-black/60 text-white px-2 py-1 rounded-lg">
                                        {item.category}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-between items-start gap-2">
                                <h3 className="text-white font-bold text-lg mb-1">
                                    {item.name}
                                </h3>
                                <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                                    item.active
                                        ? 'bg-green-500/10 text-green-400'
                                        : 'bg-gray-500/10 text-gray-400'
                                }`}>
                                    {item.active ? 'Active' : 'Inactive'}
                                </span>
                            </div>

                            <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                                {item.description}
                            </p>

                            <div className="text-xs text-gray-500 space-y-1 mb-4">
                                <p>Capacity: {item.capacity} people</p>
                                <p>Duration: {item.duration}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => openEditModal(item)}
                                    className="py-2 rounded-lg bg-dark-surface hover:bg-dark-surface/80 text-white text-sm"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteExperience(item.id)}
                                    className="py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm"
                                >
                                    Delete
                                </button>
                                <button
                                    onClick={() => toggleActive(item)}
                                    className="col-span-2 py-2 rounded-lg border border-dark-border text-gray-300 hover:text-white text-sm"
                                >
                                    {item.active ? 'Deactivate listing' : 'Activate listing'}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="glass-panel w-full max-w-xl rounded-2xl p-6 my-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-white">
                                {editingId ? 'Edit Experience' : 'Add Experience'}
                            </h2>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="text-gray-400 hover:text-white text-2xl"
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={saveExperience} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    Experience name
                                </label>
                                <input
                                    required
                                    maxLength={120}
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Riga Adventure Park"
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    Category
                                </label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                >
                                    {CATEGORIES.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    required
                                    maxLength={2000}
                                    rows={3}
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    placeholder="Describe what customers will experience..."
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">
                                        Price (€)
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.price}
                                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                                        className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-300 mb-2">
                                        Capacity
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={form.capacity}
                                        onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                                        className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    Duration
                                </label>
                                <input
                                    required
                                    value={form.duration}
                                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                    placeholder="e.g. 90 minutes"
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                    Image URL (optional)
                                </label>
                                <input
                                    type="url"
                                    value={form.image}
                                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                                    placeholder="https://..."
                                    className="w-full bg-dark-bg border border-dark-border rounded-lg p-3 text-white"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="flex-1 py-3 rounded-xl border border-dark-border text-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-3 rounded-xl bg-primary-500 text-white font-semibold disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Experience'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
