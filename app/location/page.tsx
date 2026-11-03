import React from 'react';

export default function LocationPage() {
    return (
        <div className="min-h-screen pt-4 px-4 md:px-8 max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-gradient">Our Locations</h1>
            <div className="prose prose-invert max-w-none">
                <p className="text-gray-300">
                    Find a DIGINN partner restaurant near you.
                </p>

                <div className="mt-8 p-6 bg-white/5 rounded-xl border border-white/10">
                    <h2 className="text-xl font-semibold text-white mb-2">Headquarters</h2>
                    <p className="text-gray-300">Riga, Latvia</p>
                </div>
            </div>
        </div>
    );
}
