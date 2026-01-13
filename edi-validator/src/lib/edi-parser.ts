import { X12Parser } from 'node-x12';

export interface EDISegment {
    tag: string;
    elements: string[];
    raw: string;
}

export interface ParsedEDI {
    transactionType: string;
    segments: EDISegment[];
    rawContent: string;
    isValid: boolean;
    parseMethod: 'library' | 'manual';
}

/**
 * Parse EDI content using node-x12 library or fallback to manual parsing
 */
export function parseEDI(content: string): ParsedEDI {
    const cleanedContent = content.trim();
    let segments: EDISegment[] = [];
    let transactionType = 'UNKNOWN';
    let parseMethod: 'library' | 'manual' = 'manual';

    // Always use manual parsing for reliability
    // Split by segment terminator (~)
    const lines = cleanedContent.split('~');

    lines.forEach(line => {
        // Remove all newlines and carriage returns, then trim
        const cleanLine = line.replace(/\n|\r/g, '').trim();
        if (!cleanLine) return;

        // Split by element separator (*)
        const parts = cleanLine.split('*');
        if (parts.length === 0) return;

        const tag = parts[0].toUpperCase().trim();
        if (!tag) return;

        // Extract elements (everything after the tag)
        const elements = parts.slice(1);

        // Detect transaction type from ST segment
        // ST*850*0001 -> transactionType = '850'
        if (tag === 'ST' && elements.length > 0) {
            transactionType = elements[0].trim();
            console.log('Found ST segment, transaction type:', transactionType);
        }

        segments.push({
            tag,
            elements,
            raw: cleanLine
        });
    });

    console.log('Parsed segments:', segments.length);
    console.log('Transaction type:', transactionType);
    console.log('First 5 segments:', segments.slice(0, 5).map(s => s.tag));

    return {
        transactionType,
        segments,
        rawContent: cleanedContent,
        isValid: segments.length > 0 && transactionType !== 'UNKNOWN',
        parseMethod
    };
}

/**
 * Get segment by tag
 */
export function getSegment(segments: EDISegment[], tag: string): EDISegment | undefined {
    return segments.find(s => s.tag === tag);
}

/**
 * Get all segments by tag
 */
export function getSegments(segments: EDISegment[], tag: string): EDISegment[] {
    return segments.filter(s => s.tag === tag);
}

/**
 * Get element value from segment
 */
export function getElement(segment: EDISegment | undefined, index: number): string {
    if (!segment || !segment.elements[index]) return '';
    return segment.elements[index];
}

/**
 * Check if segment exists
 */
export function hasSegment(segments: EDISegment[], tag: string): boolean {
    return segments.some(s => s.tag === tag);
}
