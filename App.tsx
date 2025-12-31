
import React, { useState, useCallback } from 'react';
import { convertToLatexStream, translateLatexToVietnameseStream } from './services/geminiService';
import FileUploader from './components/FileUploader';
import LatexEditor from './components/LatexEditor';
import { CodeIcon, UploadIcon, WandIcon, TranslateIcon } from './components/icons';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [latexCode, setLatexCode] = useState<string>('');
  const [translatedLatexCode, setTranslatedLatexCode] = useState<string>('');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [conversionMessage, setConversionMessage] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (selectedFile: File | null) => {
    setFile(selectedFile);
    setLatexCode('');
    setTranslatedLatexCode('');
    setError(null);
  };

  const fileToGenerativeParts = async (file: File) => {
    if (file.type.startsWith('image/')) {
        setConversionMessage('Đang chuẩn bị ảnh...');
        const base64EncodedData = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.readAsDataURL(file);
        });
        return [{ inlineData: { data: base64EncodedData, mimeType: file.type } }];
    } else if (file.type === 'application/pdf') {
        const pdfjs = await import('pdfjs-dist/build/pdf.mjs');
        pdfjs.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.5.136/build/pdf.worker.mjs`;

        const fileBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: fileBuffer }).promise;
        const numPages = pdf.numPages;
        const parts = [];
        
        for (let i = 1; i <= numPages; i++) {
            setConversionMessage(`Đang xử lý trang PDF ${i} trên ${numPages}...`);
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
                await page.render({ canvasContext: context, viewport: viewport }).promise;
                const base64EncodedData = canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
                parts.push({
                    inlineData: { data: base64EncodedData, mimeType: 'image/jpeg' },
                });
            }
        }
        return parts;
    }
    return [];
  };

  const handleConvertToLatex = useCallback(async () => {
    if (!file) {
      setError('Vui lòng chọn một tệp trước.');
      return;
    }
    setIsConverting(true);
    setConversionMessage('Bắt đầu chuyển đổi...');
    setError(null);
    setLatexCode('');
    setTranslatedLatexCode('');

    try {
      const parts = await fileToGenerativeParts(file);
      if (parts.length === 0) {
          setError('Không thể xử lý tệp. Nó có thể là một định dạng không được hỗ trợ.');
          setIsConverting(false);
          return;
      }

      setConversionMessage('Đang chuyển đổi sang LaTeX...');
      const stream = convertToLatexStream(parts);
      for await (const chunk of stream) {
        setLatexCode(prevCode => prevCode + chunk);
      }
    } catch (err) {
      console.error(err);
      setError('Chuyển đổi sang LaTeX thất bại. Vui lòng thử lại.');
    } finally {
      setIsConverting(false);
      setConversionMessage('');
    }
  }, [file]);
  
  const handleTranslate = useCallback(async () => {
    if (!latexCode.trim()) {
        setError('Không có mã LaTeX để dịch.');
        return;
    }
    setIsTranslating(true);
    setError(null);
    setTranslatedLatexCode('');

    try {
        const stream = translateLatexToVietnameseStream(latexCode);
        for await (const chunk of stream) {
            setTranslatedLatexCode(prevCode => prevCode + chunk);
        }
    } catch (err) {
        console.error(err);
        setError('Dịch tài liệu thất bại. Vui lòng thử lại.');
    } finally {
        setIsTranslating(false);
    }
  }, [latexCode]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg p-4 border-b border-gray-700">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-cyan-400 tracking-wider">LATEX_CUONGVIP03</h1>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        {/* Left Panel */}
        <div className="lg:w-1/3 flex flex-col gap-6">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <UploadIcon />
              1. Tải tài liệu lên
            </h2>
            <FileUploader onFileChange={handleFileChange} isProcessing={isConverting} />
          </div>

          <div className="bg-gray-800 rounded-lg shadow-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <WandIcon />
              2. Chuyển đổi sang LaTeX
            </h2>
            <button
              onClick={handleConvertToLatex}
              disabled={!file || isConverting}
              className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out flex items-center justify-center gap-2 shadow-md hover:shadow-cyan-500/50"
            >
              {isConverting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {conversionMessage || 'Đang chuyển đổi...'}
                </>
              ) : (
                'Tạo LaTeX'
              )}
            </button>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:w-2/3 flex flex-col bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden">
          <div className="flex-shrink-0 border-b border-gray-700 bg-gray-800/70 p-2 flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2 px-2 text-gray-300">
              <CodeIcon />
              Trình soạn thảo & Dịch LaTeX
            </h2>
             <button
              onClick={handleTranslate}
              disabled={!latexCode.trim() || isTranslating}
              className="bg-purple-600 hover:bg-purple-500 disabled:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm"
            >
              {isTranslating ? (
                 <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang dịch...
                </>
              ) : (
                <>
                <TranslateIcon />
                Dịch sang tiếng Việt
                </>
              )}
            </button>
          </div>
          <div className="flex-grow flex flex-col md:flex-row gap-1 p-1 relative">
            {error && <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white p-3 rounded-lg shadow-lg z-10">{error}</div>}
             <div className="w-full md:w-1/2 flex flex-col h-full">
                <h3 className="text-center bg-gray-900/50 p-2 text-sm font-semibold text-gray-400 border-b border-gray-700">Tiếng Anh (Có thể sửa)</h3>
                <LatexEditor value={latexCode} onChange={setLatexCode} />
            </div>
            <div className="w-full md:w-1/2 flex flex-col h-full">
                <h3 className="text-center bg-gray-900/50 p-2 text-sm font-semibold text-gray-400 border-b border-gray-700">Tiếng Việt (Kết quả)</h3>
                <LatexEditor value={translatedLatexCode} onChange={() => {}} readOnly={true} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
