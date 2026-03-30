// src/components/UploadResume.jsx
import React, { useRef, useState } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function UploadResume({ onFileSelect, loading }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    if (!loading) fileInputRef.current?.click();
  };

  return (
    <motion.div
      className="bg-white shadow-2xl rounded-2xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-xl font-semibold text-slate-800 mb-4 flex items-center">
        <UploadCloud className="w-5 h-5 mr-2 text-primary" /> Upload Resume
      </h2>
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-gray-400"} ${loading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileSelect}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={handleChange}
          disabled={loading}
        />
        {loading ? (
          <div className="flex flex-col items-center space-y-2">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-slate-600">Parsing resume...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <UploadCloud className="w-12 h-12 text-primary" />
            <p className="text-sm text-slate-700 font-medium">Click or drag & drop PDF/DOCX</p>
            <p className="text-xs text-slate-500">Max 5 MB</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
