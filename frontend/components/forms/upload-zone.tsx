'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, File, X, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

// --- AvatarUpload Component ---
interface AvatarUploadProps {
  value?: string; // image preview url
  onChange: (file: File | null) => void;
  error?: string;
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({ value, onChange, error }) => {
  const [preview, setPreview] = useState<string | undefined>(value);
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    // Validate image format
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file only (JPEG, PNG, WEBP).');
      return;
    }
    // Size limit 2MB
    if (file.size > 2 * 1024 * 1024) {
      alert('File size exceeds the 2MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    onChange(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = () => {
    setIsDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(undefined);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={twMerge(
          "w-28 h-28 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer relative overflow-hidden transition-all duration-300 hover:border-primary-blue hover:bg-blue-50/10",
          isDragActive && "border-primary-blue bg-blue-50/20 scale-102",
          error && "border-red-500 bg-red-50/10"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleInputChange}
        />
        {preview ? (
          <div className="relative w-full h-full group">
            <img src={preview} alt="Avatar Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <button
                type="button"
                onClick={handleRemove}
                className="p-1.5 rounded-xl bg-white text-red-650 hover:bg-red-50 transition-colors shadow-md focus:outline-none cursor-pointer"
                title="Remove Picture"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-3 text-slate-400">
            <ImageIcon size={22} className="text-slate-400 mb-1" />
            <span className="text-[9px] font-extrabold uppercase tracking-wide">
              Upload Photo
            </span>
          </div>
        )}
      </div>
      {error && <span className="text-[10px] text-red-500 font-semibold">{error}</span>}
      <span className="text-[9px] font-semibold text-slate-400 text-center">
        Drag & drop or click. Max 2MB (JPG, PNG).
      </span>
    </div>
  );
};

// --- DocumentUploader Component ---
interface DocumentUploaderProps {
  label: string;
  files: { name: string; size: string; type: string }[];
  onUpload: (newFiles: { name: string; size: string; type: string }[]) => void;
  onRemove: (fileName: string) => void;
  error?: string;
  maxSizeMB?: number;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  label,
  files,
  onUpload,
  onRemove,
  error,
  maxSizeMB = 5,
}) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFiles = (fileList: FileList) => {
    const validFiles: { name: string; size: string; type: string }[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (file.size > maxSizeMB * 1024 * 1024) {
        alert(`File "${file.name}" exceeds the ${maxSizeMB}MB limit.`);
        continue;
      }
      validFiles.push({
        name: file.name,
        size: formatSize(file.size),
        type: file.type,
      });
    }

    if (validFiles.length > 0) {
      onUpload([...files, ...validFiles]);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const onDragLeave = () => {
    setIsDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Upload Zone */}
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={twMerge(
          "w-full py-8 px-6 bg-slate-50 border-2 border-dashed border-slate-200 hover:border-primary-blue hover:bg-blue-50/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 text-center",
          isDragActive && "border-primary-blue bg-blue-50/20 scale-101",
          error && "border-red-500 bg-red-50/10"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleInputChange}
        />
        <UploadCloud size={32} className="text-slate-400 mb-2.5" />
        <h4 className="text-xs font-extrabold text-slate-800 tracking-tight">
          Upload {label}
        </h4>
        <p className="text-[10px] text-slate-450 mt-1 font-semibold leading-relaxed">
          Drag and drop files here, or click to browse. Max size {maxSizeMB}MB.
        </p>
        {error && <span className="text-[10px] text-red-500 font-bold mt-2">{error}</span>}
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar pt-2 border-t border-slate-100/50">
          {files.map((file) => (
            <div
              key={file.name}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-150 bg-white shadow-sm gap-4"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <File size={16} className="text-slate-400 shrink-0" />
                <div className="min-w-0 leading-tight text-[11px]">
                  <p className="font-extrabold text-slate-800 truncate max-w-[200px]" title={file.name}>
                    {file.name}
                  </p>
                  <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                    {file.size}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5 select-none">
                  <CheckCircle size={10} /> Ready
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(file.name);
                  }}
                  className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-650 transition-colors focus:outline-none cursor-pointer"
                  title="Remove file"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
