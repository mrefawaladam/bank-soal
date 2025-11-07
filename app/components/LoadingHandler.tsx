'use client';

interface LoadingHandlerProps {
  isLoading: boolean;
  message?: string;
}

export default function LoadingHandler({
  isLoading,
  message = 'Memproses...',
}: LoadingHandlerProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {message}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Mohon tunggu, proses ini mungkin memakan waktu beberapa detik...
          </p>
        </div>
      </div>
    </div>
  );
}

