import React from 'react';
import { Download, FileText, CheckCircle } from 'lucide-react';
import type { CodeEntry } from '../types';

interface ResultTableProps {
    results: CodeEntry[];
}

const ResultTable: React.FC<ResultTableProps> = ({ results }) => {
    const exportToCSV = () => {
        const headers = ['Folder Name', 'Path', 'File Name', 'Code'];
        const csvContent = [
            headers.join(','),
            ...results.map(entry => [
                entry.folderName,
                entry.path,
                entry.fileName,
                `"${entry.code.replace(/"/g, '""')}"` // Escape quotes in CSV
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `odoo_code_export_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportToJSON = () => {
        const jsonContent = JSON.stringify(results, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `odoo_code_export_${new Date().getTime()}.json`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const [showMarkdownPreview, setShowMarkdownPreview] = React.useState(false);
    const [markdownContent, setMarkdownContent] = React.useState('');
    const [isGeneratingMarkdown, setIsGeneratingMarkdown] = React.useState(false);

    const generateMarkdown = async () => {
        setIsGeneratingMarkdown(true);
        try {
            const response = await fetch('http://localhost:8000/api/generate-markdown', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ files: results }),
            });

            if (!response.ok) {
                throw new Error('Failed to generate markdown');
            }

            const data = await response.json();
            if (data.success) {
                setMarkdownContent(data.markdown);
                setShowMarkdownPreview(true);
            }
        } catch (error) {
            console.error('Error generating markdown:', error);
            alert('Failed to generate markdown. Please try again.');
        } finally {
            setIsGeneratingMarkdown(false);
        }
    };

    const downloadMarkdown = () => {
        const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `odoo_code_export_${new Date().getTime()}.md`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (results.length === 0) {
        return null;
    }

    return (
        <div className="fade-in" style={{ marginTop: 'var(--spacing-xl)' }}>
            {/* Header with Export Buttons */}
            <div className="flex justify-between items-center mb-lg">
                <div>
                    <h2>Extraction Results</h2>
                    <div className="flex items-center gap-sm mt-sm">
                        <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
                        <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
                            {results.length} {results.length === 1 ? 'file' : 'files'} extracted
                        </span>
                    </div>
                </div>
                <div className="flex gap-sm">
                    <button
                        className="btn btn-primary"
                        onClick={generateMarkdown}
                        disabled={isGeneratingMarkdown}
                        style={{ backgroundColor: '#0ea5e9', color: 'white' }}
                    >
                        <FileText size={18} />
                        {isGeneratingMarkdown ? 'Generating...' : 'Export to Markdown'}
                    </button>
                    <button className="btn btn-secondary" onClick={exportToJSON}>
                        <Download size={18} />
                        Export JSON
                    </button>
                    <button className="btn btn-secondary" onClick={exportToCSV}>
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Markdown Preview Modal */}
            {showMarkdownPreview && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: '#ffffff',
                        borderRadius: 'var(--radius-lg)',
                        width: '80%',
                        height: '80%',
                        display: 'flex',
                        flexDirection: 'column',
                        padding: 'var(--spacing-lg)',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                    }}>
                        <div className="flex justify-between items-center mb-md">
                            <h3 style={{ color: 'var(--color-text-primary)' }}>Markdown Preview</h3>
                            <div className="flex gap-sm">
                                <button className="btn btn-primary" onClick={downloadMarkdown}>
                                    <Download size={16} />
                                    Download .md
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setShowMarkdownPreview(false)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                        <div style={{
                            flex: 1,
                            overflow: 'auto',
                            backgroundColor: '#ffffff',
                            color: '#000000',
                            padding: 'var(--spacing-md)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)',
                            fontFamily: 'monospace',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {markdownContent}
                        </div>
                    </div>
                </div>
            )}

            {/* Results Table */}
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th style={{ width: '15%' }}>Folder Name</th>
                            <th style={{ width: '20%' }}>File Name</th>
                            <th style={{ width: '65%' }}>Code</th>
                        </tr>
                    </thead>
                    <tbody>
                        {results.map((entry, index) => (
                            <tr key={index}>
                                <td style={{ verticalAlign: 'top' }}>
                                    <div className="flex items-center gap-sm">
                                        <FileText size={16} style={{ color: 'var(--color-primary)' }} />
                                        <strong>{entry.folderName || 'N/A'}</strong>
                                    </div>
                                    <div style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--color-text-tertiary)',
                                        marginTop: 'var(--spacing-xs)',
                                        wordBreak: 'break-all'
                                    }}>
                                        {entry.path}
                                    </div>
                                </td>
                                <td style={{ verticalAlign: 'top' }}>
                                    <span className="badge">
                                        {entry.fileName || 'N/A'}
                                    </span>
                                </td>
                                <td>
                                    <div className="code-block" style={{
                                        maxHeight: '450px',
                                        overflowY: 'auto',
                                        maxWidth: '850px',
                                        overflowX: 'auto',
                                        backgroundColor: '#ffffff',
                                        color: '#000000',
                                        border: '1px solid #e5e7eb'
                                    }}>
                                        <pre>{entry.code}</pre>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Summary Stats */}
            <div className="mt-lg" style={{
                padding: 'var(--spacing-md)',
                background: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)'
            }}>
                <div className="flex gap-lg">
                    <div>
                        <div style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                            Total Files
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-primary)' }}>
                            {results.length}
                        </div>
                    </div>
                    <div>
                        <div style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                            Total Characters
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-secondary)' }}>
                            {results.reduce((sum, entry) => sum + entry.code.length, 0).toLocaleString()}
                        </div>
                    </div>
                    <div>
                        <div style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                            Total Lines
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--color-accent)' }}>
                            {results.reduce((sum, entry) => sum + entry.code.split('\n').length, 0).toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultTable;
