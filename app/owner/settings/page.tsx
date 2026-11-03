'use client';

export default function SettingsPage() {
    return (
        <div className="max-w-4xl">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
                <p className="text-gray-400">Manage your restaurant profile and preferences.</p>
            </header>

            <div className="space-y-6">
                {/* Restaurant Profile */}
                <div className="glass-panel p-8 rounded-3xl">
                    <h2 className="text-xl font-bold text-white mb-6">Restaurant Profile</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Restaurant Name</label>
                            <input
                                type="text"
                                defaultValue="The Golden Spoon"
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Cuisine Type</label>
                            <input
                                type="text"
                                defaultValue="Mediterranean"
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                            <textarea
                                rows={4}
                                defaultValue="A culinary journey through the flavors of the Mediterranean, featuring fresh ingredients and authentic recipes passed down through generations."
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none resize-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Operating Hours */}
                <div className="glass-panel p-8 rounded-3xl">
                    <h2 className="text-xl font-bold text-white mb-6">Operating Hours</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Opening Time</label>
                            <input
                                type="time"
                                defaultValue="12:00"
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Closing Time</label>
                            <input
                                type="time"
                                defaultValue="23:30"
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <button className="px-6 py-3 rounded-xl text-gray-400 hover:text-white font-medium transition-colors">
                        Cancel
                    </button>
                    <button className="glass-button px-8 py-3 rounded-xl font-semibold">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}
