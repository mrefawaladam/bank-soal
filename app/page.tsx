'use client';

import { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import TextInput from './components/TextInput';
import SoalViewer, { Soal } from './components/SoalViewer';
import LoadingHandler from './components/LoadingHandler';
import ErrorDisplay from './components/ErrorDisplay';

type Mode = 'image' | 'text';

export default function Home() {
  const [mode, setMode] = useState<Mode>('image');
  const [files, setFiles] = useState<File[]>([]);
  const [soal, setSoal] = useState<Soal[]>([]);
  const [rawText, setRawText] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Memproses...');

  const handleConvertFromImage = async () => {
    if (files.length === 0) {
      setError('Silakan pilih gambar terlebih dahulu');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingMessage('Mengunggah gambar...');

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('files', file);
      });

      setLoadingMessage('Mengekstrak teks dari gambar (OCR)...');
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat memproses');
      }

      if (data.error && data.soal.length === 0) {
        setError(data.error);
        setRawText(data.raw_text || '');
        setSoal([]);
        return;
      }

      setRawText(data.raw_text || '');
      setSoal(data.soal || []);
      
      if (data.soal.length === 0) {
        setError('Tidak ada soal yang berhasil di-generate. Pastikan teks dari gambar cukup jelas dan GROQ_API_KEY sudah di-set dengan benar.');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memproses gambar'
      );
      setSoal([]);
      setRawText('');
    } finally {
      setIsLoading(false);
      setLoadingMessage('Memproses...');
    }
  };

  const handleConvertFromText = async (text: string) => {
    if (!text || text.trim().length === 0) {
      setError('Silakan masukkan teks terlebih dahulu');
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingMessage('Generate soal dari teks...');

    try {
      setLoadingMessage('Memproses teks dengan AI...');
      const response = await fetch('/api/generate-soal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Terjadi kesalahan saat memproses');
      }

      if (data.error && data.soal.length === 0) {
        setError(data.error);
        setRawText(data.raw_text || '');
        setSoal([]);
        return;
      }

      setRawText(data.raw_text || '');
      setSoal(data.soal || []);
      
      if (data.soal.length === 0) {
        setError('Tidak ada soal yang berhasil di-generate. Pastikan teks cukup jelas dan GROQ_API_KEY sudah di-set dengan benar.');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memproses teks'
      );
      setSoal([]);
      setRawText('');
    } finally {
      setIsLoading(false);
      setLoadingMessage('Memproses...');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Bank Soal AI
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload gambar (OCR) atau input teks langsung untuk generate soal otomatis dengan AI
          </p>
        </header>

        <div className="space-y-6">
          {/* Mode Toggle */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setMode('image');
                  setFiles([]);
                  setSoal([]);
                  setRawText('');
                  setError(null);
                }}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  mode === 'image'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                📷 Upload Gambar (OCR)
              </button>
              <button
                onClick={() => {
                  setMode('text');
                  setFiles([]);
                  setSoal([]);
                  setRawText('');
                  setError(null);
                }}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  mode === 'text'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                ✍️ Input Teks Langsung
              </button>
            </div>
          </div>

          {/* Image Mode */}
          {mode === 'image' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Upload Gambar
              </h2>
              <ImageUploader onFilesSelected={setFiles} />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleConvertFromImage}
                  disabled={files.length === 0 || isLoading}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Memproses...' : 'Generate Soal'}
                </button>
              </div>
            </div>
          )}

          {/* Text Mode */}
          {mode === 'text' && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Input Teks Langsung
              </h2>
              <TextInput onTextSubmit={handleConvertFromText} isLoading={isLoading} />
            </div>
          )}

          {error && (
            <ErrorDisplay
              error={error}
              onDismiss={() => setError(null)}
            />
          )}

          {soal.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <SoalViewer soal={soal} rawText={rawText} />
            </div>
          )}
        </div>
      </div>

      <LoadingHandler isLoading={isLoading} message={loadingMessage} />
    </div>
  );
}
