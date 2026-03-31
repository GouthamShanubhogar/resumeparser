// src/pages/ProfilePage.jsx
import React, { useState } from "react";
import UploadResume from "../components/UploadResume";
import { motion } from "framer-motion";
import { mapParsedData } from "../utils/mapper";

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [autoFilled, setAutoFilled] = useState({});

  const handleFileSelect = async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Parsing failed");
      const result = await res.json();
      const mappedData = mapParsedData(result.data || {});
      setAutoFilled(mappedData);
    } catch (err) {
      console.error(err);
      alert("Failed to parse resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        Profile Information
      </h1>
      <UploadResume onFileSelect={handleFileSelect} loading={loading} />
      {/* Auto-filled form fields */}
      {Object.keys(autoFilled).length > 0 && (
        <div className="mt-6 space-y-4">
          {Object.entries(autoFilled).map(([key, value]) => {
            const isLargeField = ['skills', 'experience', 'education', 'projects'].includes(key);
            return (
              <div key={key} className="flex flex-col">
                <label className="text-sm font-medium text-slate-600 mb-1">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
                {isLargeField ? (
                  <textarea
                    value={value}
                    className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm min-h-[100px]"
                    readOnly
                  />
                ) : (
                  <input
                    type="text"
                    value={value}
                    className="border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-primary"
                    readOnly
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
