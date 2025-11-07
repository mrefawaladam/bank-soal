'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';

export interface Soal {
  pertanyaan: string;
  opsi: string[];
  jawaban: string;
  pembahasan: string;
}

interface SoalViewerProps {
  soal: Soal[];
  rawText?: string;
}

export default function SoalViewer({ soal, rawText }: SoalViewerProps) {
  const [showPembahasan, setShowPembahasan] = useState<number[]>([]);

  const togglePembahasan = (index: number) => {
    setShowPembahasan((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

  const downloadJSON = () => {
    const dataStr = JSON.stringify(soal, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `soal-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    let yPos = 20;

    soal.forEach((item, index) => {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }

      // Question
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${item.pertanyaan}`, 20, yPos, { maxWidth: 170 });
      yPos += doc.getTextDimensions(item.pertanyaan, { maxWidth: 170 }).h + 5;

      // Options
      doc.setFont('helvetica', 'normal');
      item.opsi.forEach((opsi, opsiIndex) => {
        const label = String.fromCharCode(65 + opsiIndex); // A, B, C, D
        doc.text(`${label}. ${opsi}`, 25, yPos, { maxWidth: 165 });
        yPos += 7;
      });

      // Answer
      yPos += 3;
      doc.setFont('helvetica', 'bold');
      doc.text(`Jawaban: ${item.jawaban}`, 20, yPos);
      yPos += 7;

      // Explanation
      if (item.pembahasan) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(10);
        doc.text(`Pembahasan: ${item.pembahasan}`, 20, yPos, { maxWidth: 170 });
        yPos += doc.getTextDimensions(item.pembahasan, { maxWidth: 170 }).h + 10;
      }

      yPos += 5;
    });

    doc.save(`soal-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (soal.length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Hasil Soal ({soal.length} soal)
        </h2>
        <div className="flex gap-2">
          <button
            onClick={downloadJSON}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            Download JSON
          </button>
          <button
            onClick={downloadPDF}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Download PDF
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {soal.map((item, index) => (
          <div
            key={index}
            className="p-6 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
          >
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  {index + 1}. {item.pertanyaan}
                </h3>
              </div>

              <div className="space-y-2">
                {item.opsi.map((opsi, opsiIndex) => {
                  const label = String.fromCharCode(65 + opsiIndex); // A, B, C, D
                  const isCorrect = item.jawaban.toUpperCase() === label;
                  return (
                    <div
                      key={opsiIndex}
                      className={`p-3 rounded-lg border ${
                        isCorrect
                          ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
                          : 'bg-gray-50 border-gray-200 dark:bg-gray-700/50 dark:border-gray-600'
                      }`}
                    >
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {label}. {opsi}
                        {isCorrect && (
                          <span className="ml-2 text-green-600 dark:text-green-400">
                            ✓
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Jawaban: <span className="text-green-600 dark:text-green-400">{item.jawaban}</span>
                </p>
              </div>

              {item.pembahasan && (
                <div>
                  <button
                    onClick={() => togglePembahasan(index)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                  >
                    {showPembahasan.includes(index) ? 'Sembunyikan' : 'Tampilkan'} Pembahasan
                  </button>
                  {showPembahasan.includes(index) && (
                    <div className="mt-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {item.pembahasan}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {rawText && (
        <details className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <summary className="cursor-pointer font-medium text-gray-700 dark:text-gray-300">
            Tampilkan Teks OCR
          </summary>
          <pre className="mt-4 text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
            {rawText}
          </pre>
        </details>
      )}
    </div>
  );
}

