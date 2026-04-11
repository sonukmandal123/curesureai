import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Download, Eye, Shield, Clock, AlertTriangle, Loader2, Heart, ExternalLink } from 'lucide-react';

const SharedRecordView = () => {
  const { shareId } = useParams();
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchShareInfo = async () => {
      try {
        const response = await fetch(`/api/share/${shareId}/info`);
        if (!response.ok) {
          if (response.status === 404) {
            setError('expired');
          } else {
            setError('server');
          }
          return;
        }
        const data = await response.json();
        setShareData(data);
      } catch (err) {
        console.error('Failed to fetch share info:', err);
        setError('network');
      } finally {
        setLoading(false);
      }
    };

    fetchShareInfo();
  }, [shareId]);

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="relative inline-flex">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-xl shadow-blue-500/30 animate-pulse">
              <Heart className="w-8 h-8 text-white" />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-medium text-sm">Loading medical records...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error / Expired State
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50/20 to-orange-50/10 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-10">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-amber-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              {error === 'expired' ? 'Link Expired' : 'Something Went Wrong'}
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed mb-8">
              {error === 'expired'
                ? 'This shared medical record link is no longer available. Please ask the patient to generate a new QR code.'
                : 'We couldn\'t load the shared records. Please check your connection and try again.'}
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
              <Shield className="w-3.5 h-3.5" />
              <span>Links expire to protect patient privacy</span>
            </div>
          </div>
          {/* Branding */}
          <div className="mt-8 flex items-center justify-center gap-2">
            <Heart className="w-4 h-4 text-sky-500" />
            <span className="text-sm font-bold text-slate-400">CureSure</span>
          </div>
        </div>
      </div>
    );
  }

  // Success - show the record page
  const formattedDate = shareData?.createdAt
    ? new Date(shareData.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Unknown';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-violet-50/20">
      {/* Top Bar */}
      <header className="w-full bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-md shadow-blue-500/30">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">CureSure</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-full">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-700">Verified Record</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-10">
        {/* Hero Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
          {/* Gradient Banner */}
          <div className="bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 px-8 py-8 text-white relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full" />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Shared Medical Records</h1>
                  <p className="text-blue-100 text-sm mt-0.5">
                    {shareData.recordCount} record{shareData.recordCount > 1 ? 's' : ''} shared via CureSure
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="px-8 py-6">
            {/* Info row */}
            <div className="flex flex-wrap gap-4 mb-8">
              <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-50 rounded-xl flex-1 min-w-[180px]">
                <div className="p-1.5 bg-blue-100 rounded-lg">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black">Records</p>
                  <p className="text-sm font-bold text-slate-700">{shareData.recordCount} Document{shareData.recordCount > 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-50 rounded-xl flex-1 min-w-[180px]">
                <div className="p-1.5 bg-violet-100 rounded-lg">
                  <Clock className="w-4 h-4 text-violet-600" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black">Shared On</p>
                  <p className="text-sm font-bold text-slate-700">{formattedDate}</p>
                </div>
              </div>
            </div>

            {/* Image Previews */}
            <div className="space-y-4 mb-6">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black">Medical Documents</p>
              {shareData.fileUrls && shareData.fileUrls.map((url, idx) => (
                <a
                  key={idx}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-2xl overflow-hidden border-2 border-slate-100 hover:border-blue-300 transition-all shadow-sm hover:shadow-lg"
                >
                  <img
                    src={url}
                    alt={`Medical Record ${idx + 1}`}
                    className="w-full h-auto"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <a
                href={shareData.fileUrls?.[0]}
                target="_blank"
                rel="noopener noreferrer"
                id="view-record-button"
                className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-2xl font-bold text-base hover:from-sky-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 active:translate-y-0"
              >
                <Eye className="w-5 h-5" />
                Open Full Image
              </a>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={shareData.fileUrls?.[0]}
                  download
                  id="download-button"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
                <a
                  href={shareData.fileUrls?.[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="direct-link-button"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  Direct Link
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-50 rounded-xl shrink-0">
              <Shield className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-700 mb-1">Secure & Private</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                This document was securely shared via CureSure's encrypted platform.
                Only individuals with this link can access these records.
                The link will expire after a period to protect patient privacy.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Branding */}
        <div className="mt-10 text-center pb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="w-4 h-4 text-sky-500" />
            <span className="text-sm font-bold text-slate-500">CureSure</span>
          </div>
          <p className="text-xs text-slate-400">Safe and Sure, with CureSure.</p>
        </div>
      </main>
    </div>
  );
};

export default SharedRecordView;
