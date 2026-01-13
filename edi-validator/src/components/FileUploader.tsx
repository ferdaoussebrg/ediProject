import React from 'react';
import { Upload } from 'lucide-react';

interface FileUploaderProps {
    onFileSelect: (content: string, filename: string) => void;
    accept?: string;
    label?: string;
    icon?: React.ReactNode;
}

export default function FileUploader({
    onFileSelect,
    accept = '.txt,.edi,.x12',
    label = 'Drop EDI File Here',
    icon
}: FileUploaderProps) {
    const [isDragging, setIsDragging] = React.useState(false);

    const handleFileRead = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            onFileSelect(content, file.name);
        };
        reader.readAsText(file);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFileRead(file);
        e.target.value = '';
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileRead(file);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`
        relative border-2 border-dashed rounded-lg p-16 text-center transition-all duration-300
        ${isDragging
                    ? 'scale-105'
                    : 'hover:border-[var(--accent-blue)]'
                }
      `}
            style={{
                background: isDragging ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: isDragging ? 'var(--accent-blue)' : 'var(--border-default)'
            }}
        >
            {icon || <Upload className="mx-auto mb-6 w-16 h-16" style={{ color: 'var(--text-tertiary)' }} strokeWidth={1.5} />}
            <h2 className="text-2xl font-bold mb-4 font-mono" style={{ color: 'var(--text-primary)' }}>{label}</h2>
            <p className="mb-8 font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
                Drag and drop or click to browse
            </p>

            <label className="cursor-pointer px-8 py-3 rounded font-bold transition-all inline-block hover:scale-105"
                style={{ background: 'var(--accent-blue)', color: 'white' }}
            >
                BROWSE FILES
                <input
                    type="file"
                    className="hidden"
                    onChange={handleFileInput}
                    accept={accept}
                />
            </label>
        </div>
    );
}
