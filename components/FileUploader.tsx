
import React, { useState, useCallback } from 'react';
import { FileIcon, UploadCloudIcon } from './icons';

interface FileUploaderProps {
  onFileChange: (file: File | null) => void;
  isProcessing: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileChange, isProcessing }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
      setFileName(file.name);
      onFileChange(file);
    } else {
      setFileName('Loại tệp không được hỗ trợ');
      onFileChange(null);
    }
  }, [onFileChange]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-300 ${
        isDragging ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-cyan-500'
      }`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id="file-upload"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleChange}
        accept="image/png, image/jpeg, application/pdf"
        disabled={isProcessing}
      />
      <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
        <UploadCloudIcon />
        <p className="mt-2 text-sm text-gray-400">
          <span className="font-semibold text-cyan-400">Nhấn để tải lên</span> hoặc kéo và thả
        </p>
        <p className="text-xs text-gray-500">PDF, PNG, JPG</p>
        {fileName && (
          <div className="mt-4 bg-gray-700/50 text-gray-300 text-sm rounded-md px-3 py-2 flex items-center gap-2">
            <FileIcon />
            <span className="truncate max-w-xs">{fileName}</span>
          </div>
        )}
      </label>
    </div>
  );
};

export default FileUploader;
