// src/hooks/useResumeParser.js
import { useState } from "react";
import { mapParsedData } from "../utils/mapper.js";

export const useResumeParser = (setFormData) => {
  const [loading, setLoading] = useState(false);
  const [autoFilledFields, setAutoFilledFields] = useState({});

  const parseResume = async (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    setLoading(true);
    try {
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Parsing failed");
      const result = await res.json();
      if (result.success && result.data) {
        const mapped = mapParsedData(result.data);
        setFormData(mapped);
        // Track which fields were auto‑filled
        setAutoFilledFields({
          name: !!result.data.name,
          email: !!result.data.email,
          phone: !!result.data.phone,
          location: !!result.data.location,
          skills: (result.data.skills || []).length > 0,
          experience: (result.data.experience || []).length > 0,
          education: (result.data.education || []).length > 0,
        });
        alert("Resume Parsed Successfully");
        console.log("Profile Data:", mapped);
      } else {
        throw new Error(result.error || "Parsing failed");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to parse resume. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, parseResume, autoFilledFields };
};
