"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
    CheckCircle,
    AlertCircle,
    FileText,
    RefreshCcw,
    ArrowLeft,
    XCircle,
    Download
} from 'lucide-react';
import FileUploader from '@/components/FileUploader';
import { parseEDI, EDISegment } from '@/lib/edi-parser';
import { validateSegments, getRulesForTransaction, ValidationError } from '@/lib/validation-rules';

interface ValidationResults {
    transactionType: string;
    segments: EDISegment[];
    errors: ValidationError[];
    filename: string;
}

type SeverityLevel = 'valid' | 'warning' | 'error';

export default function ValidatorPage() {
    const [results, setResults] = useState<ValidationResults | null>(null);

    const handleFileUpload = (content: string, filename: string) => {
        const parsed = parseEDI(content);

        if (!parsed.isValid || parsed.segments.length === 0) {
            setResults({
                transactionType: 'UNKNOWN',
                segments: [],
                errors: [{
                    severity: 'error',
                    message: 'Unable to parse EDI file. Please ensure it is a valid X12 format.',
                    suggestion: 'Check file format and try again'
                }],
                filename
            });
            return;
        }

        const rules = getRulesForTransaction(parsed.transactionType);
        const validationErrors = validateSegments(parsed.segments, rules);

        setResults({
            transactionType: parsed.transactionType,
            segments: parsed.segments,
            errors: validationErrors,
            filename
        });
    };

    const getSeverityLevel = (errors: ValidationError[]): SeverityLevel => {
        const criticalErrors = errors.filter(e => e.severity === 'error');
        const warnings = errors.filter(e => e.severity === 'warning');

        if (criticalErrors.length > 0) return 'error';
        if (warnings.length > 0) return 'warning';
        return 'valid';
    };

    const getSeverityConfig = (level: SeverityLevel) => {
        const configs = {
            valid: {
                bg: '#238636',
                text: '✓ VALID - Ready to Upload',
                icon: CheckCircle
            },
            warning: {
                bg: '#9e6a03',
                text: '⚠ WARNING - Can Proceed',
                icon: AlertCircle
            },
            error: {
                bg: '#da3633',
                text: '✗ INVALID - Cannot Upload',
                icon: XCircle
            }
        };
        return configs[level];
    };

    const handleReset = () => setResults(null);

    const handleDownload = () => {
        if (!results) return;
        const report = generateReport(results);
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `validation-${results.filename}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const severityLevel = results ? getSeverityLevel(results.errors) : 'valid';
    const severityConfig = getSeverityConfig(severityLevel);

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
                                EDI Validator
                            </h1>
                            <p className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                                850 / 875 / 810 / 856 / 855
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {!results ? (
                    <div className="animate-fade-in">
                        <FileUploader
                            onFileSelect={handleFileUpload}
                            label="Drop EDI File Here"
                            accept=".txt,.edi,.x12,*"
                        />
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        {/* Action Bar */}
                        <div className="flex justify-between items-center">
                            <div className="flex gap-3">
                                <div className="px-4 py-2 rounded font-mono" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Type</span>
                                    <p className="text-lg font-bold" style={{ color: 'var(--accent-blue)' }}>{results.transactionType}</p>
                                </div>
                                <div className="px-4 py-2 rounded font-mono" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Segments</span>
                                    <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{results.segments.length}</p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
                                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}
                                >
                                    <Download size={18} />
                                    Export
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm transition-colors"
                                    style={{ background: 'var(--accent-blue)', color: 'white' }}
                                >
                                    <RefreshCcw size={18} />
                                    New File
                                </button>
                            </div>
                        </div>

                        {/* Status Banner */}
                        <div className="p-8 rounded-lg" style={{ background: severityConfig.bg }}>
                            <div className="flex items-center gap-4">
                                <severityConfig.icon size={56} color="white" strokeWidth={2.5} />
                                <div className="flex-1">
                                    <h2 className="text-3xl font-bold text-white mb-2 font-mono">
                                        {severityConfig.text}
                                    </h2>
                                    {results.errors.length > 0 && (
                                        <p className="text-white/90 font-mono">
                                            {results.errors.filter(e => e.severity === 'error').length} error(s) found
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Missing/Errors */}
                            <div className="rounded-lg p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                <h3 className="text-lg font-bold mb-4 font-mono" style={{ color: 'var(--text-primary)' }}>
                                    {results.errors.length === 0 ? '✓ All Checks Passed' : '✗ Issues Found'}
                                </h3>

                                <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {results.errors.length === 0 ? (
                                        <div className="p-4 rounded font-mono text-sm" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-green)' }}>
                                            No missing segments or errors detected
                                        </div>
                                    ) : (
                                        results.errors.map((error, idx) => (
                                            <div key={idx} className="p-3 rounded font-mono text-sm" style={{
                                                background: 'var(--bg-tertiary)',
                                                borderLeft: `3px solid ${error.severity === 'error' ? 'var(--accent-red)' : 'var(--accent-yellow)'}`,
                                                color: 'var(--text-primary)'
                                            }}>
                                                <div className="font-bold mb-1" style={{ color: error.severity === 'error' ? 'var(--accent-red)' : 'var(--accent-yellow)' }}>
                                                    {error.segment || 'General'}
                                                </div>
                                                <div>{error.message}</div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Segment Viewer */}
                            <div className="rounded-lg p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
                                <h3 className="text-lg font-bold mb-4 font-mono flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                                    <FileText size={20} style={{ color: 'var(--accent-green)' }} />
                                    Segment Details
                                </h3>

                                <div className="max-h-96 overflow-auto rounded" style={{ background: 'var(--bg-tertiary)' }}>
                                    <table className="w-full font-mono text-xs">
                                        <thead style={{ background: 'var(--bg-elevated)', position: 'sticky', top: 0 }}>
                                            <tr>
                                                <th className="text-left p-2" style={{ color: 'var(--text-secondary)' }}>Tag</th>
                                                <th className="text-left p-2" style={{ color: 'var(--text-secondary)' }}>Elements</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {results.segments.map((seg, idx) => (
                                                <tr key={idx} className="border-t hover:bg-[var(--bg-elevated)] transition-colors" style={{ borderColor: 'var(--border-muted)' }}>
                                                    <td className="p-2 font-bold" style={{ color: 'var(--accent-blue)' }}>{seg.tag}</td>
                                                    <td className="p-2" style={{ color: 'var(--text-secondary)' }}>{seg.elements.join(' * ')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

function generateReport(results: ValidationResults): string {
    const lines = [
        '═══════════════════════════════════════════════════',
        '           EDI VALIDATION REPORT',
        '═══════════════════════════════════════════════════',
        '',
        `File: ${results.filename}`,
        `Transaction Type: ${results.transactionType}`,
        `Total Segments: ${results.segments.length}`,
        `Status: ${results.errors.length === 0 ? 'VALID' : 'INVALID'}`,
        `Date: ${new Date().toLocaleString()}`,
        '',
        '───────────────────────────────────────────────────',
        'VALIDATION RESULTS',
        '───────────────────────────────────────────────────',
    ];

    if (results.errors.length === 0) {
        lines.push('✓ All validation checks passed');
        lines.push('✓ File is ready for upload');
    } else {
        lines.push(`Found ${results.errors.length} issue(s):\n`);
        results.errors.forEach((error, idx) => {
            lines.push(`${idx + 1}. [${error.severity.toUpperCase()}] ${error.message}`);
            if (error.segment) {
                lines.push(`   Segment: ${error.segment}`);
            }
            lines.push('');
        });
    }

    lines.push('═══════════════════════════════════════════════════');
    return lines.join('\n');
}
