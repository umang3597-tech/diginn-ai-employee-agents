import { ValidationDetail } from '@/types/api';

/**
 * Field name mappings for common API fields to UI labels
 * Add custom mappings as needed
 */
const defaultFieldMappings: Record<string, string> = {
    customerName: 'Customer Name',
    totalAmount: 'Total Amount',
    items: 'Order Items',
    email: 'Email',
    password: 'Password',
    phone: 'Phone Number',
    address: 'Address',
    name: 'Name',
    description: 'Description',
    cuisine: 'Cuisine Type',
    date: 'Date',
    time: 'Time',
    guests: 'Number of Guests',
    partySize: 'Party Size',
};

/**
 * Parse validation errors from API response and map to form field names
 * @param details - Array of validation details from API error
 * @param fieldMapping - Optional custom field mappings to merge with defaults
 * @returns Record of field name to error message
 */
export function parseValidationErrors(
    details: ValidationDetail[] | undefined,
    fieldMapping?: Record<string, string>
): Record<string, string> {
    if (!details || !Array.isArray(details)) {
        return {};
    }

    const mappings = { ...defaultFieldMappings, ...fieldMapping };
    const errors: Record<string, string> = {};

    for (const detail of details) {
        // Handle nested field names like "items.0.name" -> "items"
        const baseField = detail.field.split('.')[0];
        const displayName = mappings[baseField] || capitalizeFirst(baseField);

        // If field already has an error, append the new one
        if (errors[baseField]) {
            errors[baseField] += `. ${detail.message}`;
        } else {
            errors[baseField] = detail.message;
        }
    }

    return errors;
}

/**
 * Capitalize first letter of a string
 */
function capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Check if an error response contains validation errors
 */
export function isValidationError(error: any): boolean {
    return (
        error?.response?.status === 400 &&
        error?.response?.data?.error?.code === 'VALIDATION_ERROR' &&
        Array.isArray(error?.response?.data?.error?.details)
    );
}

/**
 * Extract validation details from axios error
 */
export function getValidationDetails(error: any): ValidationDetail[] {
    if (isValidationError(error)) {
        return error.response.data.error.details;
    }
    return [];
}
