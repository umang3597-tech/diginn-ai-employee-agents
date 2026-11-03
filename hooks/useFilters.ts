import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export interface FilterState {
    category: string;
    startDate: string;
    endDate: string;
    city: string;
    minPrice: string;
    maxPrice: string;
    search: string;
    source: string;
    [key: string]: string;
}

export function useFilters() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const filters = useMemo(() => {
        const params: any = {};
        searchParams.forEach((value, key) => {
            params[key] = value;
        });
        return params as FilterState;
    }, [searchParams]);

    const updateFilter = useCallback((key: string, value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value === null || value === '') {
            params.delete(key);
        } else {
            params.set(key, value);
        }
        // Always reset to page 1 on filter change
        if (key !== 'page') {
            params.set('page', '1');
        }
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }, [searchParams, router, pathname]);

    const clearFilters = useCallback(() => {
        router.push(pathname, { scroll: false });
    }, [pathname, router]);

    return {
        filters,
        updateFilter,
        clearFilters
    };
}
