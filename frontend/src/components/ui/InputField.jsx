// src/components/ui/InputField.jsx
import React from "react";

export default function InputField({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  required = false,
  error = "",
  autoFilled = false,
}) {
  const baseClasses = "w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary transition-colors";
  const errorClasses = error ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-primary";
  const autoFillClasses = autoFilled ? "border-green-500 bg-green-50" : "";

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${baseClasses} ${errorClasses} ${autoFillClasses}`}
        required={required}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  );
}
