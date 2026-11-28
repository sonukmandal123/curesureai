import React, { useState, useEffect } from 'react';
import { X, Check, Loader2, QrCode, FileText, Pill, ClipboardList, Copy, Key, Clock, Download, AlertTriangle, ExternalLink } from 'lucide-react';
import api from '../../api/api';

const ShareRecordModal = ({ isOpen, onClose }) => {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null); // { shareUrl, qrCode, expiresAt, requiresPin }
  const [error, setError] = useState('');
  
  const [pin, setPin] = useState('');
  const [expiryDays, setExpiryDays] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setSelected([]);
      setError('');
      setPin('');
      setExpiryDays(1);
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
    
    // PIN Validation
    if (pin && pin.length !== 4) {
      setError('PIN must be exactly 4 digits');
      return;
    }

    setGenerating(true);
    setError('');

    try {
      const { data } = await api.post('/records/share', { 
        recordIds: selected,
        expiryDays,
        pin: pin || null
      });

      console.log('[Share] Backend Response:', data);
      
      // Ensure we have a valid link even if some backend variables are missing
      if (data && !data.shareUrl && data.shareId) {
        data.shareUrl = `${window.location.origin}/shared/${data.shareId}`;
      }

      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(result.shareUrl);
    alert('Link copied to clipboard!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Secure Share</h2>
              <p className="text-xs text-slate-400">Create a secure link for your doctor</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative">
          {!result ? (
            <>
              {/* Security Settings Panel */}
              <div className="bg-white px-6 py-5 border-b border-slate-200">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Security Settings</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* Expiry */}
                  <div>
                     <label className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-2">
                       <Clock className="w-3.5 h-3.5" /> Link Expiry
                     </label>
                     <select 
                       value={expiryDays} 
                       onChange={(e) => setExpiryDays(e.target.value)}
                       className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                     >
                       <option value={1}>24 Hours</option>
                       <option value={7}>7 Days</option>
                       <option value={30}>30 Days</option>
                     </select>
                  </div>

                  {/* PIN */}
                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-2">
                       <Key className="w-3.5 h-3.5" /> 4-Digit PIN <span className="font-normal text-slate-400">(Optional)</span>
                     </label>
                     <input
                       type="text"
                       maxLength={4}
                       placeholder="e.g. 1234"
                       value={pin}
                       onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                       className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold tracking-widest placeholder:tracking-normal focus:ring-2 focus:ring-blue-500 focus:outline-none"
                     />
                  </div>
                </div>
              </div>

              {/* Records List Header */}
              {!loading && records.length > 0 && (
                <div className="px-6 py-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Select Documents</span>
                  <button onClick={selectAll} className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                    {selected.length === records.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
              )}

              {/* Records List */}
              <div className="px-4 pb-4 space-y-2">
                {loading ? (
                  <div className="flex items-center justify-center py-12 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                ) : records.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p className="font-medium">No records found</p>
                    <p className="text-xs mt-1 text-slate-400">Upload records to share them securely.</p>
                  </div>
                ) : (
                  records.map(record => {
                    const isSelected = selected.includes(record._id);
                    const isPrescription = record.type === 'prescription';

                    return (
                      <button
                        key={record._id}
                        onClick={() => toggleSelect(record._id)}
                        className={`w-full p-4 rounded-xl flex items-center gap-4 text-left transition-all duration-200 border bg-white ${
                          isSelected ? 'border-blue-500 shadow-md shadow-blue-500/10' : 'border-slate-200 hover:border-blue-300'
                        }`}
                      >
                         <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>

                        <div className={`p-2 rounded-lg shrink-0 ${isPrescription ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {isPrescription ? <Pill className="w-4 h-4" /> : <ClipboardList className="w-4 h-4" />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-800 truncate">
                            {isPrescription ? (record.diagnosis || 'Prescription') : (record.reportType || record.diagnosis || 'Medical Report')}
                          </p>
                          <p className="text-xs font-medium text-slate-400 truncate mt-0.5">
                            {record.date || 'No Date'} • {record.doctorName || 'Doctor'}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            /* Result View - QR Code + Share Link */
            <div className="p-8 flex flex-col items-center text-center bg-white min-h-full">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4 border-4 border-white shadow-sm">
                <Check className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-1">Share Link Ready!</h3>
              <p className="text-sm font-medium text-slate-500 mb-8 px-4">
                Your medical summary is ready to be securely shared.
              </p>

              {/* QR Code as a link */}
              <a 
                href={result.shareUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-white p-4 rounded-2xl border-2 border-dashed border-slate-200 shadow-sm mb-4 inline-block hover:border-blue-400 transition-colors group relative"
                title="Click to open link directly"
              >
                <img src={result.qrCode} alt="QR Code" className="w-48 h-48 mx-auto" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-white/80 transition-opacity rounded-xl">
                  <span className="text-xs font-bold text-blue-600 flex items-center gap-1">
                    <ExternalLink className="w-3.5 h-3.5" /> Open in Browser
                  </span>
                </div>
              </a>

              <div className="mb-6 w-full max-w-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Share Link</p>
                <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-[11px] font-medium text-slate-500 truncate mb-4">
                  {result.shareUrl}
                </div>

                {result.requiresPin && (
                  <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl border border-blue-100 flex items-center gap-2 text-sm font-bold w-full shadow-sm">
                    <Key className="w-4 h-4 shrink-0" />
                    PIN required for access: <span className="tracking-wider text-xl font-black bg-white px-2 py-0.5 rounded ml-auto shadow-sm border border-blue-100">{pin}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 w-full max-w-sm">
                <button
                  onClick={handleCopyLink}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition font-bold text-sm"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </button>
                <a
                  href={result.qrCode}
                  download="curesure_qr.png"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-bold text-sm shadow-lg shadow-blue-500/30"
                >
                  <Download className="w-4 h-4" /> Save QR
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Generate Button */}
        {!result && (
          <div className="p-4 border-t border-slate-100 bg-white shrink-0">
            {error && (
               <div className="bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm font-bold mb-4">
                 <AlertTriangle className="w-4 h-4" /> {error}
               </div>
            )}
            <button
              onClick={handleGenerate}
              disabled={selected.length === 0 || generating}
              className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Secure Link...
                </>
              ) : (
                <>
                  <QrCode className="w-4 h-4" />
                  Generate Secure Share ({selected.length})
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
