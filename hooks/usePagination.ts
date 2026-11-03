import { useState, useCallback } from 'react';

// This hook is useful if we were managing pagination locally, 
// strictly speaking our implementation relies on URL params via useFilters,
// but we can provide helper functions to bridge the UI.

export function usePagination(
    totalPages: number,
    currentPage: number,
    onPageChange: (page: number) => void
) {
    const goToNextPage = useCallback(() => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    }, [currentPage, totalPages, onPageChange]);

    const goToPreviousPage = useCallback(() => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    }, [currentPage, onPageChange]);

    const setPage = useCallback((page: number) => {
        if (page >= 1 && page <= totalPages) {
            onPageChange(page);
        }
    }, [totalPages, onPageChange]);

    return {
        currentPage,
        totalPages,
        goToNextPage,
        goToPreviousPage,
        setPage
    };
}
