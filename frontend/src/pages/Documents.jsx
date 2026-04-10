import React from 'react';
import { FileUp, File, Trash2, Eye, Download } from 'lucide-react';
import Card from '../components/Card';

const Documents = () => {
  const files = [
    { id: 1, name: 'Dr_Patel_Prescription.pdf', size: '1.2 MB', date: 'Oct 24, 2026', type: 'Prescription' },
    { id: 2, name: 'Blood_Report_Q3.pdf', size: '3.4 MB', date: 'Sep 15, 2026', type: 'Lab Report' },
    { id: 3, name: 'ECG_Scan_May.jpeg', size: '2.1 MB', date: 'May 10, 2026', type: 'Scan' },
  ];

  return (
    <div className="p-8 pb-20">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medical Documents</h1>
          <p className="text-slate-500 mt-1">Manage and view your uploaded health records securely.</p>
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors shadow-sm shadow-primary/30">
          <FileUp className="w-5 h-5" />
          Upload Document
        </button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-sm">
                <th className="pb-3 pt-2 font-medium">File Name</th>
                <th className="pb-3 pt-2 font-medium">Type</th>
                <th className="pb-3 pt-2 font-medium">Date Uploaded</th>
                <th className="pb-3 pt-2 font-medium">Size</th>
                <th className="pb-3 pt-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.id} className="border-b border-slate-100 last:border-none hover:bg-slate-50/50 transition-colors">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-primary rounded-lg">
                        <File className="w-5 h-5" />
                      </div>
                      <span className="font-medium text-slate-700">{file.name}</span>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-slate-600">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                      {file.type}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-slate-600">{file.date}</td>
                  <td className="py-4 text-sm text-slate-600">{file.size}</td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button className="p-1.5 text-slate-400 hover:text-primary transition-colors tooltip-trigger" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-slate-700 transition-colors tooltip-trigger" title="Download">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-danger transition-colors tooltip-trigger" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {files.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <File className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-800">No documents yet</h3>
              <p className="text-slate-500 mt-1">Upload your prescriptions or lab reports to get started.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Documents;
