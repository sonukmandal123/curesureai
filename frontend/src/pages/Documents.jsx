import React, { useState, useEffect, useRef } from 'react';
import { FileUp, File, Trash2, Eye, Download, Loader2 } from 'lucide-react';
import Card from '../components/Card';
import api from '../api/api';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const fetchDocuments = async () => {
    try {
      const { data } = await api.get('/upload');
      setDocuments(data);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await api.delete(`/upload/${id}`);
      setDocuments(documents.filter(doc => doc._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="p-8 pb-20">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medical Documents</h1>
          <p className="text-slate-500 mt-1">Manage and view your uploaded health records securely.</p>
        </div>
        
        <div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".jpg,.jpeg,.png,.pdf"
          />
          <button 
            disabled={uploading}
            onClick={() => fileInputRef.current.click()}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors shadow-sm shadow-primary/30 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileUp className="w-5 h-5" />}
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
               <Loader2 className="w-10 h-10 animate-spin mb-2" />
               <p>Loading your documents...</p>
            </div>
          ) : (
            <>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-sm">
                    <th className="pb-3 pt-2 font-medium">File Name</th>
                    <th className="pb-3 pt-2 font-medium">Date Uploaded</th>
                    <th className="pb-3 pt-2 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc._id} className="border-b border-slate-100 last:border-none hover:bg-slate-50/50 transition-colors">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 text-primary rounded-lg">
                            <File className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="font-medium text-slate-700 block">{doc.fileName}</span>
                            <span className="text-xs text-slate-400">Cloud Storage ID: {doc.publicId.split('/').pop()}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-slate-600">
                        {new Date(doc.uploadedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <a 
                            href={doc.fileUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-1.5 text-slate-400 hover:text-primary transition-colors" 
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          <button 
                            onClick={() => handleDelete(doc._id)}
                            className="p-1.5 text-slate-400 hover:text-danger transition-colors" 
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {documents.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <File className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-800">No documents yet</h3>
                  <p className="text-slate-500 mt-1">Upload your prescriptions or lab reports to get started.</p>
                </div>
              )}
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Documents;
