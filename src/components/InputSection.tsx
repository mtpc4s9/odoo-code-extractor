import React, { useState } from 'react';
import { FolderOpen, FilePlus, Trash2, Search } from 'lucide-react';

interface InputSectionProps {
    onSubmit: (folderPath: string, filePaths: string[]) => void;
    isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onSubmit, isLoading }) => {
    const [folderPath, setFolderPath] = useState('');
    const [filePaths, setFilePaths] = useState<string[]>(['']);

    const handleAddFilePath = () => {
        setFilePaths([...filePaths, '']);
    };

    const handleRemoveFilePath = (index: number) => {
        const newFilePaths = filePaths.filter((_, i) => i !== index);
        setFilePaths(newFilePaths.length === 0 ? [''] : newFilePaths);
    };

    const handleFilePathChange = (index: number, value: string) => {
        const newFilePaths = [...filePaths];
        newFilePaths[index] = value;
        setFilePaths(newFilePaths);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form submitted');
        const validFilePaths = filePaths.filter(path => path.trim() !== '');
        console.log('Valid file paths:', validFilePaths);
        console.log('Folder path:', folderPath);
        onSubmit(folderPath || '', validFilePaths);
    };

    return (
        <div className="card card-glass fade-in">
            <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
                <div>
                    <h2 className="mb-md">Extract Odoo Code</h2>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
                        Enter the addon folder path or specific file paths from the Odoo 18 repository
                    </p>
                </div>

                {/* Folder Path Input */}
                <div className="input-group">
                    <label className="input-label">
                        <FolderOpen size={16} />
                        Folder Path
                    </label>
                    <input
                        type="text"
                        className="input"
                        value={folderPath}
                        onChange={(e) => setFolderPath(e.target.value)}
                        placeholder="e.g., account or sale_management"
                    />
                    <small style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                        Enter the addon folder name (optional if specific file paths are provided)
                    </small>
                </div>

                {/* File Paths Input */}
                <div className="input-group">
                    <label className="input-label">
                        <FilePlus size={16} />
                        File Paths (Optional)
                    </label>
                    <div className="flex flex-col gap-sm">
                        {filePaths.map((filePath, index) => (
                            <div key={index} className="flex gap-sm">
                                <input
                                    type="text"
                                    className="input"
                                    style={{ flex: 1 }}
                                    value={filePath}
                                    onChange={(e) => handleFilePathChange(index, e.target.value)}
                                    placeholder="e.g., models/account_move.py or account/models/account_move.py"
                                />
                                {filePaths.length > 1 && (
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => handleRemoveFilePath(index)}
                                        style={{ padding: 'var(--spacing-sm)' }}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="btn btn-secondary mt-sm"
                        onClick={handleAddFilePath}
                        style={{ alignSelf: 'flex-start' }}
                    >
                        <FilePlus size={18} />
                        Add File Path
                    </button>
                    <small style={{ color: 'var(--color-text-tertiary)', fontSize: '0.85rem' }}>
                        Leave empty to extract all files from the folder
                    </small>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading || (!folderPath.trim() && !filePaths.some(p => p.trim()))}
                    style={{ alignSelf: 'flex-start' }}
                >
                    {isLoading ? (
                        <>
                            <span className="spinner" />
                            Extracting...
                        </>
                    ) : (
                        <>
                            <Search size={18} />
                            Extract Code
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default InputSection;
