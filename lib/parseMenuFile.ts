'use client';

import * as XLSX from 'xlsx';

export interface ParsedMenuItem {
    name: string;
    description: string;
    price: number;
    category: string;
}

/**
 * Parse an Excel file (.xlsx, .xls) into menu items
 * Expected columns: Name, Description, Price, Category
 */
export async function parseExcelFile(file: File): Promise<ParsedMenuItem[]> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                // Convert to JSON with header row
                const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);

                const items: ParsedMenuItem[] = jsonData.map((row: any) => {
                    // Try to match common column name patterns
                    const name = row.Name || row.name || row.Item || row.item || row['Item Name'] || '';
                    const description = row.Description || row.description || row.Desc || row.desc || '';
                    const priceRaw = row.Price || row.price || row.Cost || row.cost || 0;
                    const category = row.Category || row.category || row.Type || row.type || 'Uncategorized';

                    // Parse price - remove currency symbols and convert
                    let price = 0;
                    if (typeof priceRaw === 'number') {
                        price = priceRaw;
                    } else if (typeof priceRaw === 'string') {
                        price = parseFloat(priceRaw.replace(/[€$£,]/g, '')) || 0;
                    }

                    return {
                        name: String(name).trim(),
                        description: String(description).trim(),
                        price,
                        category: String(category).trim()
                    };
                }).filter(item => item.name); // Filter out empty rows

                resolve(items);
            } catch (error) {
                reject(new Error('Failed to parse Excel file. Please check the format.'));
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsBinaryString(file);
    });
}

/**
 * Parse a PDF file into menu items (basic text extraction)
 * Note: PDF parsing is complex - this provides basic functionality
 */
export async function parsePDFFile(file: File): Promise<ParsedMenuItem[]> {
    // For client-side PDF parsing, we can use a simple approach
    // Note: Full PDF parsing requires server-side processing with pdf-parse
    // This is a placeholder that returns an error message
    throw new Error('PDF parsing requires server-side processing. Please use Excel format (.xlsx) for now.');
}

/**
 * Main function to parse menu file based on type
 */
export async function parseMenuFile(file: File): Promise<ParsedMenuItem[]> {
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        return parseExcelFile(file);
    } else if (fileName.endsWith('.pdf')) {
        return parsePDFFile(file);
    } else {
        throw new Error('Unsupported file format. Please upload .xlsx or .xls file.');
    }
}
