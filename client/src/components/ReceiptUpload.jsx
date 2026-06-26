import React, { useState, useRef } from 'react';
import { uploadReceipt } from '../services/aiApi.js';
import { Upload, FileImage, AlertCircle, FileText, Loader2, Sparkles } from 'lucide-react';
import { showToast } from '../App.jsx';

const ReceiptUpload = ({ onParsedReceipt }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (selectedFile) => {
    if (!selectedFile) return;

    // Check size (max 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      showToast('File size must be under 5MB', 'error');
      return;
    }

    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!allowed.includes(selectedFile.mimetype || selectedFile.type)) {
      showToast('Invalid file format. Please upload JPG, PNG or PDF.', 'error');
      return;
    }

    setFile(selectedFile);

    // Create preview
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreviewUrl('pdf-placeholder'); // Placeholder for PDF files
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleOcrScan = async () => {
    if (!file) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('receipt', file);

    try {
      showToast('Starting AI receipt extraction...', 'info');
      const response = await uploadReceipt(formData);
      
      if (response.success && response.data) {
        showToast('Receipt parsed successfully!', 'success');
        onParsedReceipt(response.data);
      } else {
        showToast('AI parser returned invalid data structure', 'error');
      }
    } catch (error) {
      console.error(error);
      showToast(error.message || 'AI extraction failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="glass-card border rounded-3xl p-6 flex flex-col items-center">
      <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-1.5 self-start">
        <Sparkles className="w-5 h-5 text-indigo-500" />
        AI Receipt scanner
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed self-start">
        Upload a clear receipt image to extract the merchant, date, total amount, and line items automatically.
      </p>

      {/* Drag area */}
      {!file ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className={`w-full py-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
            dragActive
              ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10'
              : 'border-slate-300 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-900/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/png, image/jpeg, image/jpg, application/pdf"
            onChange={handleChange}
          />
          <Upload className="w-8 h-8 text-slate-400 dark:text-slate-500 mb-3 animate-pulse" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Drag and drop receipt here
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Supports JPEG, PNG, or PDF up to 5MB
          </p>
        </div>
      ) : (
        /* Preview area */
        <div className="w-full flex flex-col gap-4">
          <div className="relative w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 overflow-hidden flex items-center justify-center h-48">
            {previewUrl === 'pdf-placeholder' ? (
              <div className="flex flex-col items-center gap-2">
                <FileText className="w-12 h-12 text-indigo-400" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                  {file.name}
                </span>
              </div>
            ) : (
              <img
                src={previewUrl}
                alt="Receipt Preview"
                className="w-full h-full object-contain"
              />
            )}

            <button
              type="button"
              disabled={loading}
              onClick={removeFile}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/70 dark:bg-slate-950/70 hover:bg-slate-950 hover:scale-105 text-white transition-all text-xs font-bold"
              title="Remove File"
            >
              ✕
            </button>
          </div>

          <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FileImage className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate max-w-[150px]">
                {file.name}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleOcrScan}
            className="w-full py-3 bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white rounded-xl font-semibold text-sm tracking-wider flex items-center justify-center gap-2 transition-all duration-200 shadow-md shadow-brand-500/20 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Scanning receipt...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Extract Receipt details
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ReceiptUpload;
