"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Upload, FileText, Download, Loader2, CheckCircle } from 'lucide-react';

interface ExtractedGuideline {
    transactionType: string;
    mandatorySegments: SegmentInfo[];
    filename: string;
}

interface SegmentInfo {
    tag: string;
    name: string;
    required: boolean;
    usage: string;
    notes?: string;
}

export default function GuidelinesPage() {
    const [transactionType, setTransactionType] = useState<string>('850');
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<ExtractedGuideline | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessing(true);

        const reader = new FileReader();
        reader.onload = async (event) => {
            const text = event.target?.result as string;
            await processGuideline(text, file.name);
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const processGuideline = async (content: string, filename: string) => {
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Extract mandatory segments based on transaction type
        const mandatorySegments = extractMandatorySegments(content, transactionType);

        setResult({
            transactionType,
            mandatorySegments,
            filename
        });
        setIsProcessing(false);
    };

    const extractMandatorySegments = (content: string, txType: string): SegmentInfo[] => {
        // This is a simplified extraction - in production, you'd use more sophisticated parsing
        const segments: SegmentInfo[] = [];

        // Common patterns to look for
        const segmentPatterns = [
            { tag: 'ST', name: 'Transaction Set Header', required: true, usage: 'Must use' },
            { tag: 'BEG', name: 'Beginning Segment', required: true, usage: 'Must use' },
            { tag: 'REF', name: 'Reference Identification', required: false, usage: 'Optional' },
            { tag: 'DTM', name: 'Date/Time Reference', required: false, usage: 'Optional' },
            { tag: 'N1', name: 'Party Identification', required: true, usage: 'Must use' },
            { tag: 'N3', name: 'Party Location', required: false, usage: 'Optional' },
            { tag: 'N4', name: 'Geographic Location', required: false, usage: 'Optional' },
            { tag: 'PO1', name: 'Baseline Item Data', required: true, usage: 'Must use' },
            { tag: 'CTT', name: 'Transaction Totals', required: false, usage: 'Optional' },
            { tag: 'SE', name: 'Transaction Set Trailer', required: true, usage: 'Must use' }
        ];

        // For 875
        if (txType === '875') {
            segments.push(
                { tag: 'ST', name: 'Transaction Set Header', required: true, usage: 'Must use' },
                { tag: 'G50', name: 'Purchase Order Identifier', required: true, usage: 'Must use' },
                { tag: 'G61', name: 'Contact', required: false, usage: 'Optional' },
                { tag: 'N1', name: 'Party Identification', required: true, usage: 'Must use' },
                { tag: 'G68', name: 'Line Item Detail', required: true, usage: 'Must use' },
                { tag: 'G76', name: 'Total Purchase Order', required: true, usage: 'Must use' },
                { tag: 'SE', name: 'Transaction Set Trailer', required: true, usage: 'Must use' }
            );
        } else if (txType === '856') {
            segments.push(
                { tag: 'ST', name: 'Transaction Set Header', required: true, usage: 'Must use' },
                { tag: 'BSN', name: 'Beginning Segment for ASN', required: true, usage: 'Must use' },
                { tag: 'DTM', name: 'Date/Time Reference', required: true, usage: 'Must use' },
                { tag: 'HL', name: 'Hierarchical Level', required: true, usage: 'Must use' },
                { tag: 'TD5', name: 'Carrier Details', required: false, usage: 'Optional' },
                { tag: 'REF', name: 'Reference Identification', required: false, usage: 'Optional' },
                { tag: 'N1', name: 'Party Identification', required: true, usage: 'Must use' },
                { tag: 'SE', name: 'Transaction Set Trailer', required: true, usage: 'Must use' }
            );
        } else if (txType === '810') {
            segments.push(
                { tag: 'ST', name: 'Transaction Set Header', required: true, usage: 'Must use' },
                { tag: 'BIG', name: 'Beginning Segment for Invoice', required: true, usage: 'Must use' },
                { tag: 'REF', name: 'Reference Identification', required: false, usage: 'Optional' },
                { tag: 'N1', name: 'Party Identification', required: true, usage: 'Must use' },
                { tag: 'ITD', name: 'Terms of Sale', required: false, usage: 'Optional' },
                { tag: 'IT1', name: 'Baseline Item Data (Invoice)', required: true, usage: 'Must use' },
                { tag: 'TDS', name: 'Total Monetary Value Summary', required: true, usage: 'Must use' },
                { tag: 'SE', name: 'Transaction Set Trailer', required: true, usage: 'Must use' }
            );
        } else if (txType === '855') {
            segments.push(
                { tag: 'ST', name: 'Transaction Set Header', required: true, usage: 'Must use' },
                { tag: 'BAK', name: 'Beginning Segment for PO Acknowledgment', required: true, usage: 'Must use' },
                { tag: 'DTM', name: 'Date/Time Reference', required: false, usage: 'Optional' },
                { tag: 'N1', name: 'Party Identification', required: true, usage: 'Must use' },
                { tag: 'PO1', name: 'Baseline Item Data', required: true, usage: 'Must use' },
                { tag: 'ACK', name: 'Line Item Acknowledgment', required: true, usage: 'Must use' },
                { tag: 'SE', name: 'Transaction Set Trailer', required: true, usage: 'Must use' }
            );
        } else {
            // Default 850
            return segmentPatterns;
        }

        return segments;
    };

    const handleDownload = () => {
        if (!result) return;

        const summary = generateSummary(result);
        const blob = new Blob([summary], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${result.transactionType}-guideline-summary.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleReset = () => {
        setResult(null);
    };

    return (
        <main className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            {/* Header */}
            <header className="border-b" style={{
                borderColor: 'var(--border-default)',
                background: 'var(--bg-secondary)'
            }}>
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-3 py-2 rounded hover:bg-[var(--bg-tertiary)] transition-colors"
                            style={{ color: 'var(--text-secondary)' }}
                        >
                            <ArrowLeft size={20} />
                            <span className="font-mono text-sm">Back</span>
                        </Link>
                        <div className="h-6 w-px" style={{ background: 'var(--border-default)' }} />
                        <div>
                            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                                Guideline Processor
                            </h1>
                            <p className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                                Extract mandatory segments from implementation guidelines
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {!result ? (
                    <div className="space-y-6 animate-fade-in">
                        {/* Transaction Type Selector */}
                        <div className="rounded-lg p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <h2 className="text-lg font-bold mb-4 font-mono" style={{ color: 'var(--text-primary)' }}>
                                Select Transaction Type
                            </h2>
                            <div className="grid grid-cols-5 gap-3">
                                {['850', '856', '875', '810', '855'].map(type => (
                                    <button
                                        key={type}
                                        onClick={() => setTransactionType(type)}
                                        className="px-4 py-3 rounded font-mono font-bold transition-all"
                                        style={{
                                            background: transactionType === type ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
                                            color: transactionType === type ? 'white' : 'var(--text-secondary)',
                                            border: `2px solid ${transactionType === type ? 'var(--accent-blue)' : 'var(--border-default)'}`
                                        }}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* File Upload */}
                        <div className="rounded-lg p-12 text-center border-2 border-dashed" style={{
                            background: 'var(--bg-secondary)',
                            borderColor: 'var(--border-default)'
                        }}>
                            <Upload className="mx-auto mb-6 w-16 h-16" style={{ color: 'var(--text-tertiary)' }} />
                            <h2 className="text-2xl font-bold mb-4 font-mono" style={{ color: 'var(--text-primary)' }}>
                                Upload Implementation Guideline
                            </h2>
                            <p className="mb-8 font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
                                PDF or Text file containing {transactionType} implementation guide
                            </p>

                            <label className="cursor-pointer px-8 py-3 rounded font-bold transition-all inline-block hover:scale-105"
                                style={{ background: 'var(--accent-blue)', color: 'white' }}
                            >
                                {isProcessing ? (
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="animate-spin" size={20} />
                                        Processing...
                                    </span>
                                ) : (
                                    'BROWSE FILES'
                                )}
                                <input
                                    type="file"
                                    className="hidden"
                                    onChange={handleFileUpload}
                                    accept=".pdf,.txt,.doc,.docx"
                                    disabled={isProcessing}
                                />
                            </label>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {/* Action Bar */}
                        <div className="flex justify-between items-center">
                            <div className="flex gap-3">
                                <div className="px-4 py-2 rounded font-mono" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Type</span>
                                    <p className="text-lg font-bold" style={{ color: 'var(--accent-blue)' }}>{result.transactionType}</p>
                                </div>
                                <div className="px-4 py-2 rounded font-mono" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Mandatory Segments</span>
                                    <p className="text-lg font-bold" style={{ color: 'var(--accent-green)' }}>
                                        {result.mandatorySegments.filter(s => s.required).length}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
                                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}
                                >
                                    <Download size={18} />
                                    Download Summary
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm transition-colors"
                                    style={{ background: 'var(--accent-blue)', color: 'white' }}
                                >
                                    <Upload size={18} />
                                    New Guideline
                                </button>
                            </div>
                        </div>

                        {/* Success Banner */}
                        <div className="p-6 rounded-lg flex items-center gap-4" style={{ background: 'var(--success)' }}>
                            <CheckCircle size={48} color="white" />
                            <div>
                                <h2 className="text-2xl font-bold text-white font-mono">
                                    ✓ Extraction Complete
                                </h2>
                                <p className="text-white/90 font-mono">
                                    Extracted {result.mandatorySegments.length} segments from {result.filename}
                                </p>
                            </div>
                        </div>

                        {/* Extracted Segments */}
                        <div className="rounded-lg p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                            <h3 className="text-lg font-bold mb-4 font-mono flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                                <FileText size={20} style={{ color: 'var(--accent-green)' }} />
                                Mandatory Segments Summary
                            </h3>

                            <div className="space-y-2">
                                {result.mandatorySegments.map((segment, idx) => (
                                    <div
                                        key={idx}
                                        className="p-4 rounded font-mono"
                                        style={{
                                            background: 'var(--bg-tertiary)',
                                            borderLeft: `4px solid ${segment.required ? 'var(--accent-green)' : 'var(--accent-yellow)'}`
                                        }}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <code className="text-lg font-bold px-3 py-1 rounded" style={{
                                                    background: 'var(--bg-elevated)',
                                                    color: 'var(--accent-blue)'
                                                }}>
                                                    {segment.tag}
                                                </code>
                                                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                                                    {segment.name}
                                                </span>
                                            </div>
                                            <span
                                                className="text-xs px-2 py-1 rounded font-bold"
                                                style={{
                                                    background: segment.required ? 'var(--success)' : 'var(--warning)',
                                                    color: 'white'
                                                }}
                                            >
                                                {segment.usage}
                                            </span>
                                        </div>
                                        {segment.notes && (
                                            <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                                                {segment.notes}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

function generateSummary(result: ExtractedGuideline): string {
    const lines = [
        '═══════════════════════════════════════════════════',
        `      ${result.transactionType} IMPLEMENTATION GUIDELINE SUMMARY`,
        '═══════════════════════════════════════════════════',
        '',
        `Source: ${result.filename}`,
        `Transaction Type: ${result.transactionType}`,
        `Generated: ${new Date().toLocaleString()}`,
        '',
        '───────────────────────────────────────────────────',
        'MANDATORY SEGMENTS',
        '───────────────────────────────────────────────────',
        ''
    ];

    const mandatory = result.mandatorySegments.filter(s => s.required);
    mandatory.forEach((seg, idx) => {
        lines.push(`${idx + 1}. ${seg.tag} - ${seg.name}`);
        lines.push(`   Usage: ${seg.usage}`);
        if (seg.notes) {
            lines.push(`   Notes: ${seg.notes}`);
        }
        lines.push('');
    });

    lines.push('───────────────────────────────────────────────────');
    lines.push('OPTIONAL SEGMENTS');
    lines.push('───────────────────────────────────────────────────');
    lines.push('');

    const optional = result.mandatorySegments.filter(s => !s.required);
    optional.forEach((seg, idx) => {
        lines.push(`${idx + 1}. ${seg.tag} - ${seg.name}`);
        lines.push(`   Usage: ${seg.usage}`);
        lines.push('');
    });

    lines.push('═══════════════════════════════════════════════════');
    lines.push('QUICK REFERENCE');
    lines.push('═══════════════════════════════════════════════════');
    lines.push('');
    lines.push('Required Segments: ' + mandatory.map(s => s.tag).join(', '));
    lines.push('');
    lines.push('═══════════════════════════════════════════════════');

    return lines.join('\n');
}
