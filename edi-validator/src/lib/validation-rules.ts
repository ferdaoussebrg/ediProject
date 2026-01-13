import { EDISegment, getSegment, getSegments, getElement, hasSegment } from './edi-parser';

export interface ValidationRule {
    segment: string;
    label: string;
    required: boolean;
    minOccurs?: number;
    maxOccurs?: number;
    elements?: ElementRule[];
}

export interface ElementRule {
    position: number;
    name: string;
    required: boolean;
    minLength?: number;
    maxLength?: number;
    dataType?: 'AN' | 'N' | 'R' | 'ID' | 'DT' | 'TM';
    validValues?: string[];
}

export interface ValidationError {
    severity: 'error' | 'warning' | 'info';
    segment?: string;
    element?: string;
    message: string;
    suggestion?: string;
}

// 850 Purchase Order validation rules (Orderful standard)
export const RULES_850: ValidationRule[] = [
    {
        segment: 'ST',
        label: 'Transaction Set Header',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Transaction Set Identifier Code', required: true, dataType: 'ID', validValues: ['850'] },
            { position: 2, name: 'Transaction Set Control Number', required: true, dataType: 'AN', minLength: 4, maxLength: 9 }
        ]
    },
    {
        segment: 'BEG',
        label: 'Beginning Segment for Purchase Order',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Transaction Set Purpose Code', required: true, dataType: 'ID' },
            { position: 2, name: 'Purchase Order Type Code', required: true, dataType: 'ID' },
            { position: 3, name: 'Purchase Order Number', required: true, dataType: 'AN', minLength: 1, maxLength: 22 },
            { position: 5, name: 'Date', required: true, dataType: 'DT', minLength: 8, maxLength: 8 }
        ]
    },
    {
        segment: 'REF',
        label: 'Reference Identification',
        required: false
    },
    {
        segment: 'DTM',
        label: 'Date/Time Reference',
        required: false
    },
    {
        segment: 'N1',
        label: 'Party Identification',
        required: true,
        minOccurs: 1,
        elements: [
            { position: 1, name: 'Entity Identifier Code', required: true, dataType: 'ID' },
            { position: 2, name: 'Name', required: false, dataType: 'AN', maxLength: 60 }
        ]
    },
    {
        segment: 'N3',
        label: 'Party Location',
        required: false
    },
    {
        segment: 'N4',
        label: 'Geographic Location',
        required: false
    },
    {
        segment: 'PO1',
        label: 'Baseline Item Data',
        required: true,
        minOccurs: 1,
        elements: [
            { position: 1, name: 'Assigned Identification', required: false, dataType: 'AN' },
            { position: 2, name: 'Quantity Ordered', required: true, dataType: 'R' },
            { position: 3, name: 'Unit of Measure Code', required: true, dataType: 'ID' },
            { position: 4, name: 'Unit Price', required: true, dataType: 'R' }
        ]
    },
    {
        segment: 'PID',
        label: 'Product/Item Description',
        required: false
    },
    {
        segment: 'CTT',
        label: 'Transaction Totals',
        required: false,
        elements: [
            { position: 1, name: 'Number of Line Items', required: true, dataType: 'N' }
        ]
    },
    {
        segment: 'SE',
        label: 'Transaction Set Trailer',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Number of Included Segments', required: true, dataType: 'N' },
            { position: 2, name: 'Transaction Set Control Number', required: true, dataType: 'AN' }
        ]
    }
];

// 875 Grocery Products Purchase Order validation rules
export const RULES_875: ValidationRule[] = [
    {
        segment: 'ST',
        label: 'Transaction Set Header',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Transaction Set Identifier Code', required: true, dataType: 'ID', validValues: ['875'] },
            { position: 2, name: 'Transaction Set Control Number', required: true, dataType: 'AN', minLength: 4, maxLength: 9 }
        ]
    },
    {
        segment: 'G50',
        label: 'Purchase Order Identifier',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Order Status Code', required: true, dataType: 'ID' },
            { position: 2, name: 'Purchase Order Number', required: true, dataType: 'AN', minLength: 1, maxLength: 22 },
            { position: 3, name: 'Purchase Order Date', required: true, dataType: 'DT', minLength: 8, maxLength: 8 }
        ]
    },
    {
        segment: 'G61',
        label: 'Contact',
        required: false
    },
    {
        segment: 'N1',
        label: 'Party Identification',
        required: true,
        minOccurs: 1,
        elements: [
            { position: 1, name: 'Entity Identifier Code', required: true, dataType: 'ID' },
            { position: 2, name: 'Name', required: false, dataType: 'AN', maxLength: 60 }
        ]
    },
    {
        segment: 'N2',
        label: 'Additional Name Information',
        required: false
    },
    {
        segment: 'N3',
        label: 'Party Location',
        required: false
    },
    {
        segment: 'N4',
        label: 'Geographic Location',
        required: false
    },
    {
        segment: 'G68',
        label: 'Line Item Detail - Product',
        required: true,
        minOccurs: 1,
        elements: [
            { position: 1, name: 'Quantity Ordered', required: true, dataType: 'N' },
            { position: 2, name: 'Unit of Measure Code', required: true, dataType: 'ID' },
            { position: 3, name: 'Unit Price', required: true, dataType: 'R' }
        ]
    },
    {
        segment: 'G69',
        label: 'Line Item Detail - Description',
        required: false
    },
    {
        segment: 'G76',
        label: 'Total Purchase Order',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Quantity Ordered', required: true, dataType: 'N' },
            { position: 2, name: 'Unit of Measure Code', required: true, dataType: 'ID' },
            { position: 3, name: 'Weight', required: false, dataType: 'R' }
        ]
    },
    {
        segment: 'SE',
        label: 'Transaction Set Trailer',
        required: true,
        minOccurs: 1,
        maxOccurs: 1,
        elements: [
            { position: 1, name: 'Number of Included Segments', required: true, dataType: 'N' },
            { position: 2, name: 'Transaction Set Control Number', required: true, dataType: 'AN' }
        ]
    }
];

/**
 * Validate EDI segments against rules
 */
export function validateSegments(segments: EDISegment[], rules: ValidationRule[]): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check required segments
    rules.forEach(rule => {
        if (rule.required) {
            const foundSegments = getSegments(segments, rule.segment);

            if (foundSegments.length === 0) {
                errors.push({
                    severity: 'error',
                    segment: rule.segment,
                    message: `Missing required segment: ${rule.label} (${rule.segment})`,
                    suggestion: `Add ${rule.segment} segment to your EDI file`
                });
            } else {
                // Check occurrence constraints
                if (rule.minOccurs && foundSegments.length < rule.minOccurs) {
                    errors.push({
                        severity: 'error',
                        segment: rule.segment,
                        message: `${rule.segment} must occur at least ${rule.minOccurs} time(s), found ${foundSegments.length}`,
                        suggestion: `Add more ${rule.segment} segments`
                    });
                }

                if (rule.maxOccurs && foundSegments.length > rule.maxOccurs) {
                    errors.push({
                        severity: 'error',
                        segment: rule.segment,
                        message: `${rule.segment} must occur at most ${rule.maxOccurs} time(s), found ${foundSegments.length}`,
                        suggestion: `Remove extra ${rule.segment} segments`
                    });
                }

                // Validate elements for each occurrence
                foundSegments.forEach((seg, idx) => {
                    if (rule.elements) {
                        validateElements(seg, rule.elements, errors);
                    }
                });
            }
        }
    });

    // Check segment order (basic)
    const stIndex = segments.findIndex(s => s.tag === 'ST');
    const seIndex = segments.findIndex(s => s.tag === 'SE');

    if (stIndex !== -1 && seIndex !== -1 && stIndex >= seIndex) {
        errors.push({
            severity: 'error',
            message: 'ST segment must come before SE segment',
            suggestion: 'Reorder segments: ST should be first, SE should be last'
        });
    }

    return errors;
}

/**
 * Validate element values
 */
function validateElements(segment: EDISegment, elementRules: ElementRule[], errors: ValidationError[]): void {
    elementRules.forEach(rule => {
        const value = getElement(segment, rule.position - 1);

        if (rule.required && !value) {
            errors.push({
                severity: 'error',
                segment: segment.tag,
                element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                message: `Missing required element: ${rule.name} at position ${rule.position}`,
                suggestion: `Add ${rule.name} to ${segment.tag} segment`
            });
            return;
        }

        if (value) {
            // Length validation
            if (rule.minLength && value.length < rule.minLength) {
                errors.push({
                    severity: 'error',
                    segment: segment.tag,
                    element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                    message: `${rule.name} is too short (min: ${rule.minLength}, got: ${value.length})`,
                    suggestion: `Ensure ${rule.name} has at least ${rule.minLength} characters`
                });
            }

            if (rule.maxLength && value.length > rule.maxLength) {
                errors.push({
                    severity: 'error',
                    segment: segment.tag,
                    element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                    message: `${rule.name} is too long (max: ${rule.maxLength}, got: ${value.length})`,
                    suggestion: `Shorten ${rule.name} to ${rule.maxLength} characters or less`
                });
            }

            // Valid values check
            if (rule.validValues && !rule.validValues.includes(value)) {
                errors.push({
                    severity: 'error',
                    segment: segment.tag,
                    element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                    message: `Invalid value for ${rule.name}: "${value}"`,
                    suggestion: `Use one of: ${rule.validValues.join(', ')}`
                });
            }

            // Data type validation
            if (rule.dataType === 'N' && !/^\d+$/.test(value)) {
                errors.push({
                    severity: 'error',
                    segment: segment.tag,
                    element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                    message: `${rule.name} must be numeric, got: "${value}"`,
                    suggestion: `Use only digits (0-9) for ${rule.name}`
                });
            }

            if (rule.dataType === 'DT' && !/^\d{8}$/.test(value)) {
                errors.push({
                    severity: 'error',
                    segment: segment.tag,
                    element: `${segment.tag}${String(rule.position).padStart(2, '0')}`,
                    message: `${rule.name} must be in YYYYMMDD format, got: "${value}"`,
                    suggestion: `Use date format YYYYMMDD (e.g., 20260113)`
                });
            }
        }
    });
}

/**
 * Get validation rules based on transaction type
 */
export function getRulesForTransaction(transactionType: string): ValidationRule[] {
    switch (transactionType) {
        case '850':
            return RULES_850;
        case '875':
            return RULES_875;
        default:
            return [];
    }
}
