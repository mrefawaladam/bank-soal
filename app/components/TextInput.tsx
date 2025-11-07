'use client';

import { useState } from 'react';

interface TextInputProps {
  onTextSubmit: (text: string) => void;
  isLoading?: boolean;
}

export default function TextInput({ onTextSubmit, isLoading }: TextInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length === 0) {
      return;
    }
    onTextSubmit(text.trim());
  };

  const handleClear = () => {
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="text-input"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Masukkan Teks
        </label>
        <textarea
          id="text-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste atau ketik teks di sini untuk generate soal..."
          rows={10}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100 resize-none"
          disabled={isLoading}
        />
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          {text.length} karakter
        </p>
      </div>
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={handleClear}
          disabled={isLoading || text.length === 0}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600 transition-colors"
        >
          Hapus
        </button>
        <button
          type="submit"
          disabled={isLoading || text.trim().length === 0}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Memproses...' : 'Generate Soal'}
        </button>
      </div>
    </form>
  );
}

