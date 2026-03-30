// src/utils/mapper.js
export const mapParsedData = (data) => ({
  name: data.name || "",
  email: data.email || "",
  phone: data.phone || "",
  location: data.location || "",
  skills: data.skills || [],
  experience: data.experience || [],
  education: data.education || []
});
