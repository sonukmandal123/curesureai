import React, { useState, useEffect } from 'react';
import { X, Check, Loader2, Download, QrCode, FileText, Pill, ClipboardList, ExternalLink } from 'lucide-react';
import api from '../../api/api';

const ShareRecordModal = ({ isOpen, onClose }) => {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null); // { pdfUrl, qrCode }
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setSelected([]);
      setError('');
      fetchRecords();
    }
  }, [isOpen]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/records');
      setRecords(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selected.length === records.length) {
      setSelected([]);
    } else {
      setSelected(records.map(r => r._id));
    }
  };

  const handleGenerate = async () => {
    if (selected.length === 0) return;
    setGenerating(true);
    setError('');

    try {
      const { data } = await api.post('/records/share', { recordIds: selected }, { timeout: 120000 });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-primary to-blue-600 rounded-xl text-white">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Share Records</h2>
              <p className="text-xs text-slate-400">Select records to generate a shareable PDF with QR code</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {!result ? (
            <>
              {/* Select All */}
              {!loading && records.length > 0 && (
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <button onClick={selectAll} className="text-xs font-bold text-primary hover:underline">
                    {selected.length === records.length ? 'Deselect All' : 'Select All'}
                  </button>
                  <span className="text-xs text-slate-400 font-medium">{selected.length} of {records.length} selected</span>
                </div>
              )}

              {/* Records List */}
              <div className="divide-y divide-slate-50">
                {loading ? (
                  <div className="flex items-center justify-center py-16 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : records.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                    <p className="font-medium">No records to share</p>
                    <p className="text-xs mt-1">Upload records first from My Records.</p>
                  </div>
                ) : (
                  records.map(record => {
                    const isSelected = selected.includes(record._id);
                    const isPrescription = record.type === 'prescription';

                    return (
                      <button
                        key={record._id}
                        onClick={() => toggleSelect(record._id)}
                        className={`w-full px-6 py-3.5 flex items-center gap-4 text-left transition-all duration-150 ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50/50'
                        }`}
                      >
                        {/* Checkbox */}
                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'bg-primary border-primary text-white'
                            : 'border-slate-300'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>

                        {/* Type Icon */}
                        <div className={`p-2 rounded-lg shrink-0 ${
                          isPrescription ? 'bg-blue-50 text-primary' : 'bg-purple-50 text-purple-600'
                        }`}>
                          {isPrescription ? <Pill className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700 truncate">
                            {isPrescription ? (record.issue || 'Prescription') : (record.reportType || record.issue || 'Medical Report')}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {record.doctorName || 'Doctor'} • {record.date || 'No date'}
                          </p>
                        </div>

                        {/* Badge */}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                          isPrescription ? 'bg-primary/10 text-primary' : 'bg-purple-100 text-purple-600'
                        }`}>
                          {isPrescription ? 'Rx' : 'Report'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            /* Result View - QR Code + Download */
            <div className="px-6 py-8 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                <Check className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Share Ready!</h3>
              <p className="text-sm text-slate-500 mb-6">{result.recordCount} record{result.recordCount > 1 ? 's' : ''} merged into a single PDF</p>

              {/* QR Code */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6">
                <img src={result.qrCode} alt="QR Code" className="w-48 h-48" />
              </div>

              <p className="text-xs text-slate-400 mb-6 max-w-xs">
                Show this QR code to your doctor. They can scan it to view your medical records instantly.
              </p>

              {/* Action Buttons */}
              <div className="flex gap-3 w-full">
                <a
                  href={result.downloadUrl || result.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
                <a
                  href={result.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View PDF
                </a>
                <a
                  href={result.qrCode}
                  download="curesure_qr.png"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  Save QR
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Generate Button */}
        {!result && (
          <div className="px-6 py-4 border-t border-slate-100 shrink-0">
            {error && (
              <p className="text-xs text-red-500 font-medium mb-2 text-center">{error}</p>
            )}
            <button
              onClick={handleGenerate}
              disabled={selected.length === 0 || generating}
              className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/25 disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating PDF & QR Code...
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  Generate Share Package ({selected.length})
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareRecordModal;
