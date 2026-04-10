import React, { useState } from 'react';
import { Upload, FileUp, Loader2, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../api/api';
import Card from '../Card';

const UploadRecordForm = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, ocr, ai, success, error
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setStatus('idle');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setStatus('uploading');
    try {
      // Use actual status updates if backend supported them, but since we are awaiting
      // one big request, we'll use a single "Processing" state with a helpful subtext.
      const { data } = await api.post('/records/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000 // 2 minute timeout for frontend
      });

      setStatus('success');
      if (onUploadSuccess) onUploadSuccess(data.record);
      setTimeout(() => setFile(null), 2000); // Clear after success view
    } catch (err) {
      console.error('Upload Error:', err);
      setError(err.response?.data?.message || 'Processing failed. Check file size and format.');
      setStatus('error');
    }
  };

  const statusConfig = {
    uploading: { icon: Loader2, text: 'Scanning & Uploading... (May take 30-60s)', color: 'text-primary' },
    success: { icon: CheckCircle, text: 'Analysis Complete!', color: 'text-success' },
    error: { icon: AlertCircle, text: error || 'Failed to process document', color: 'text-danger' }
  };

  const CurrentIcon = statusConfig[status]?.icon || Upload;

  return (
    <Card className="mb-8 overflow-hidden">
      <div className="p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <FileUp className="w-5 h-5 text-primary" />
          Add New Medical Record
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative group">
            <input
              type="file"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              accept=".jpg,.jpeg,.png,.pdf"
              disabled={status !== 'idle' && status !== 'error' && status !== 'success'}
            />
            <div className={`border-2 border-dashed rounded-xl p-8 transition-all duration-300 flex flex-col items-center justify-center gap-3 ${
              file ? 'border-primary bg-blue-50/30' : 'border-slate-200 hover:border-primary hover:bg-slate-50'
            }`}>
              <div className={`p-3 rounded-full ${file ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                <CurrentIcon className={`w-6 h-6 ${status !== 'idle' && status !== 'success' && status !== 'error' ? 'animate-spin' : ''}`} />
              </div>
              <p className="text-sm font-medium text-slate-600 text-center">
                {file ? file.name : 'Click to upload or drag and drop prescription image'}
              </p>
              <p className="text-xs text-slate-400">Supports JPG, PNG, PDF (Max 5MB)</p>
            </div>
          </div>

          {status !== 'idle' && (
            <div className={`flex items-center justify-center gap-2 text-sm font-semibold p-3 rounded-lg bg-slate-50 border border-slate-100 ${statusConfig[status]?.color}`}>
              {statusConfig[status]?.text}
            </div>
          )}

          <button
            type="submit"
            disabled={!file || (status !== 'idle' && status !== 'error' && status !== 'success')}
            className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:shadow-none"
          >
            Start AI Processing
          </button>
        </form>
      </div>
    </Card>
  );
};

export default UploadRecordForm;
