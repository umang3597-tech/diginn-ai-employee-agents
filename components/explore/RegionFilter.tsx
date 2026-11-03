'use client';

import { motion } from 'framer-motion';

const REGIONS = [
    { id: 'all', name: 'All Regions' },
    { id: 'Riga', name: 'Riga' },
    { id: 'Jurmala', name: 'Jurmala' },
    { id: 'Liepaja', name: 'Liepaja' },
    { id: 'Kuldiga', name: 'Kuldiga' },
    { id: 'Cesis', name: 'Cesis' },
    { id: 'Sigulda', name: 'Sigulda' },
    { id: 'Valmiera', name: 'Valmiera' },
    { id: 'Ventspils', name: 'Ventspils' },
];

interface RegionFilterProps {
    activeRegion: string;
    setActiveRegion: (region: string) => void;
}

export default function RegionFilter({ activeRegion, setActiveRegion }: RegionFilterProps) {
    return (
        <div
            className="flex items-center gap-2 overflow-x-auto overflow-y-hidden py-2 w-full touch-pan-x bg-black/20 backdrop-blur-sm rounded-xl px-2 custom-scrollbar-hide"
            style={{
                scrollbarWidth: 'none',  /* Firefox */
                msOverflowStyle: 'none'  /* IE 10+ */
            }}
        >
            <style jsx>{`
                .custom-scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
            <span className="text-gray-400 text-sm font-medium mr-2 whitespace-nowrap">Region:</span>
            {REGIONS.map((region) => (
                <button
                    key={region.id}
                    onClick={() => setActiveRegion(region.id)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border ${activeRegion === region.id
                        ? 'bg-primary-500 text-white border-primary-500 shadow-md'
                        : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
                        }`}
                >
                    {region.name}
                </button>
            ))}
        </div>
    );
}
