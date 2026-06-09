'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { 
  Upload, 
  FileText, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  FolderOpen,
  ArrowRight,
  BookOpen
} from 'lucide-react';

interface HistoryItem {
  id: string;
  filename: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';
  error: string | null;
  createdAt: string;
  subjectId: string | null;
  subject: {
    name: string;
  } | null;
}

export default function AdminDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [activeProcessingId, setActiveProcessingId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Fetch upload history
  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle drop event
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
      } else {
        alert('Please select a PDF file.');
      }
    }
  };

  // File input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // Run PDF Processing task
  const runProcessing = async (pdfId: string) => {
    setActiveProcessingId(pdfId);
    setUploadStatus('Extracting PDF text and generating structured questions using AI...');
    
    try {
      const processRes = await fetch('/api/admin/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfId }),
      });
      
      const processData = await processRes.json();
      
      if (processRes.ok) {
        setUploadStatus(`Success! Created/updated subject "${processData.subjectName}" with ${processData.questionsAdded} questions.`);
        setFile(null);
      } else {
        setUploadStatus(`Error: ${processData.error}`);
      }
    } catch (err: any) {
      console.error(err);
      setUploadStatus(`Processing request failed: ${err.message}`);
    } finally {
      setActiveProcessingId(null);
      fetchHistory();
    }
  };

  // Handle Upload
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setUploadStatus('Uploading PDF file...');
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        await runProcessing(data.pdfId);
      } else {
        setUploadStatus(`Upload failed: ${data.error}`);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      setUploadStatus(`Upload request failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Page Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-gray-400 mt-1">
            Upload course materials to generate subject-isolated quizzes automatically.
          </p>
        </div>
      </div>

      {/* Grid: Upload Box + Quick Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload panel */}
        <div className="lg:col-span-2 bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <h2 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
            <Upload className="h-5 w-5 text-indigo-400" />
            Upload PDF Document
          </h2>

          <form onSubmit={handleUploadSubmit} className="space-y-5">
            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-500/5' 
                  : 'border-gray-800 hover:border-gray-750 bg-[#0F1420]/50'
              }`}
            >
              <input
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <label htmlFor="pdf-upload" className="w-full flex flex-col items-center justify-center cursor-pointer">
                <div className="h-12 w-12 rounded-xl bg-gray-800/80 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform duration-300 border border-gray-750">
                  <FileText className="h-6 w-6 text-indigo-400" />
                </div>
                
                {file ? (
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-200">{file.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-300">
                      Drag & drop your PDF file, or <span className="text-indigo-400">browse</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1.5">
                      Supports MCQ sheets, syllabus notes, and exam papers
                    </p>
                  </div>
                )}
              </label>
            </div>

            {/* Submit & Status Info */}
            <div className="space-y-4">
              {file && (
                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-indigo-750 disabled:to-purple-800 text-white font-semibold rounded-xl transition-all shadow-lg shadow-indigo-650/10"
                >
                  {isUploading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <Upload className="h-5 w-5" />
                  )}
                  {isUploading ? 'Extracting & Generating...' : 'Generate Quiz Subject'}
                </button>
              )}

              {/* Status Message */}
              {uploadStatus && (
                <div className={`p-4 rounded-xl border text-sm flex gap-3 ${
                  uploadStatus.includes('Error') || uploadStatus.includes('failed')
                    ? 'bg-red-500/10 border-red-500/20 text-red-400'
                    : uploadStatus.includes('Success')
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                }`}>
                  {uploadStatus.includes('Error') || uploadStatus.includes('failed') ? (
                    <XCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : uploadStatus.includes('Success') ? (
                    <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  ) : (
                    <RefreshCw className="h-5 w-5 shrink-0 mt-0.5 animate-spin" />
                  )}
                  <p className="font-medium leading-relaxed">{uploadStatus}</p>
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Quick Instructions / System Rules */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-indigo-400" />
              AI Agent Rules
            </h3>
            <ul className="space-y-3.5 text-sm text-gray-400">
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>Each uploaded PDF is processed as exactly **one subject** mapping.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>If a subject of the same name already exists in the database, the questions are strictly **appended** under it.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>The AI automatically filters out formatting tags, parses MCQ grids, shuffles options, and isolates data.</span>
              </li>
            </ul>
          </div>
          
          <div className="mt-8 pt-6 border-t border-gray-800/80 flex items-center justify-between">
            <span className="text-xs text-gray-500">Need to audit questions?</span>
            <Link href="/admin/questions" className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-all">
              Manage DB
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Upload History Table */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4">Upload Logs</h2>
        
        {isLoadingHistory ? (
          <div className="py-12 flex items-center justify-center text-gray-400">
            <RefreshCw className="h-8 w-8 animate-spin text-indigo-500 mr-3" />
            Loading upload history...
          </div>
        ) : history.length === 0 ? (
          <div className="py-16 text-center text-gray-500 border border-gray-850 rounded-xl bg-[#0B0F19]/30">
            <FileText className="h-12 w-12 text-gray-700 mx-auto mb-3" />
            <p className="font-semibold text-sm">No uploads recorded yet</p>
            <p className="text-xs text-gray-650 mt-1">Upload a PDF questionnaire to populate the logs</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 font-semibold pb-3">
                  <th className="pb-3 pr-4">File Name</th>
                  <th className="pb-3 px-4">Subject Map</th>
                  <th className="pb-3 px-4">Uploaded At</th>
                  <th className="pb-3 px-4">Processing Status</th>
                  <th className="pb-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-850/80">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-800/20 group transition-all">
                    <td className="py-4 pr-4 font-medium max-w-xs truncate text-gray-200">
                      {item.filename}
                    </td>
                    <td className="py-4 px-4 text-gray-300">
                      {item.subject ? (
                        <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                          <BookOpen className="h-4 w-4" />
                          {item.subject.name}
                        </span>
                      ) : (
                        <span className="text-gray-500 italic">Unmapped</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-gray-400">
                      {new Date(item.createdAt).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-4 px-4">
                      {item.status === 'SUCCESS' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-450 border border-emerald-500/10">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Completed
                        </span>
                      )}
                      {item.status === 'FAILED' && (
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/10 w-fit">
                            <XCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                          {item.error && (
                            <span className="text-xs text-red-400/80 font-mono max-w-xs truncate" title={item.error}>
                              {item.error}
                            </span>
                          )}
                        </div>
                      )}
                      {item.status === 'PROCESSING' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/10 text-yellow-400 border border-yellow-500/10">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Processing
                        </span>
                      )}
                      {item.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/10">
                          <Clock className="h-3.5 w-3.5" />
                          Queued
                        </span>
                      )}
                    </td>
                    <td className="py-4 pl-4 text-right">
                      {item.status === 'FAILED' && (
                        <button
                          onClick={() => runProcessing(item.id)}
                          disabled={activeProcessingId !== null}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-semibold rounded-lg text-indigo-400 border border-gray-700 transition-all"
                        >
                          <RefreshCw className={`h-3 w-3 ${activeProcessingId === item.id ? 'animate-spin' : ''}`} />
                          Reprocess
                        </button>
                      )}
                      {item.status === 'SUCCESS' && item.subject && (
                        <Link
                          href={`/admin/questions?subjectId=${item.subjectId}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-indigo-950/45 text-xs font-semibold rounded-lg text-indigo-400 hover:text-indigo-300 border border-gray-750 hover:border-indigo-900/35 transition-all"
                        >
                          View Qs
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
