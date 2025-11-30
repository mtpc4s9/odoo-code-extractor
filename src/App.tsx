import { useState } from 'react';
import axios from 'axios';
import { Code2, AlertCircle } from 'lucide-react';
import InputSection from './components/InputSection';
import ResultTable from './components/ResultTable';
import type { CodeEntry } from './types';
import './index.css';

function App() {
  const [results, setResults] = useState<CodeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExtract = async (folderPath: string, filePaths: string[]) => {
    console.log('handleExtract called with:', { folderPath, filePaths });
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:8000/api/extract', {
        folderPath,
        filePaths
      });

      if (response.data.success) {
        setResults(response.data.data);
      } else {
        setError(response.data.error || 'Failed to extract code');
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const errorMessage = err.response?.data?.error || err.message;
        if (errorMessage === 'Network Error') {
          setError('Network Error: Is the backend server running on port 8000?');
        } else {
          setError(errorMessage);
        }
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: 'var(--spacing-xl)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="text-center mb-xl">
          <div className="flex items-center justify-center gap-md mb-md">
            <Code2 size={48} style={{ color: 'var(--color-primary)' }} />
            <h1>Odoo Code Extractor</h1>
          </div>
          <p style={{
            fontSize: '1.1rem',
            color: 'var(--color-text-secondary)',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Extract source code from Odoo 18 addons on GitHub for analysis and documentation
          </p>
        </header>

        {/* Input Section */}
        <InputSection onSubmit={handleExtract} isLoading={isLoading} />

        {/* Error Message */}
        {error && (
          <div className="fade-in mt-lg" style={{
            padding: 'var(--spacing-md)',
            background: 'hsla(0, 75%, 60%, 0.1)',
            border: '1px solid var(--color-error)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)'
          }}>
            <AlertCircle size={20} style={{ color: 'var(--color-error)' }} />
            <div>
              <strong style={{ color: 'var(--color-error)' }}>Error:</strong>{' '}
              <span style={{ color: 'var(--color-text-secondary)' }}>{error}</span>
            </div>
          </div>
        )}

        {/* Results Table */}
        <ResultTable results={results} />

        {/* Footer */}
        <footer className="text-center mt-2xl" style={{
          padding: 'var(--spacing-lg)',
          color: 'var(--color-text-tertiary)',
          fontSize: '0.9rem'
        }}>
          <p>
            Powered by <strong style={{ color: 'var(--color-primary)' }}>GitHub API</strong> ·
            Built with <strong style={{ color: 'var(--color-secondary)' }}>React</strong> &
            <strong style={{ color: 'var(--color-accent)' }}> Python</strong>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
