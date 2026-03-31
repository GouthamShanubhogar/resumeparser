// src/utils/mapper.js
export const mapParsedData = (data) => {
  // Format experience as readable text
  const experienceText = Array.isArray(data.experience) && data.experience.length > 0
    ? data.experience
        .map((e, idx) => {
          if (typeof e === 'string') return e;
          const role = e.role || '';
          const company = e.company ? ` at ${e.company}` : '';
          const duration = e.duration ? ` (${e.duration})` : '';
          return `${role}${company}${duration}`;
        })
        .filter(e => e.trim().length > 0)
        .join('\n\n')
    : '';

  // Format projects as readable text
  const projectsText = Array.isArray(data.projects) && data.projects.length > 0
    ? data.projects
        .map((p, idx) => {
          const title = typeof p === 'string' ? p : (p.title || '');
          const description = p.description ? `\nDescription: ${p.description}` : '';
          const technologies = p.technologies?.length ? `\nTechnologies: ${p.technologies.join(', ')}` : '';
          return `${idx + 1}. ${title}${description}${technologies}`;
        })
        .join('\n\n')
    : '';

  // Format education as readable text
  const educationText = Array.isArray(data.education) && data.education.length > 0
    ? data.education
        .map(e => {
          if (typeof e === 'string') return e;
          const degree = e.degree || '';
          const school = e.school ? ` - ${e.school}` : '';
          const year = e.year ? ` (${e.year})` : '';
          return `${degree}${school}${year}`;
        })
        .filter(e => e.trim().length > 0)
        .join('\n\n')
    : '';

  return {
    name: data.name || "",
    email: data.email || "",
    phone: data.phone || "",
    location: data.location || "",
    skills: Array.isArray(data.skills) ? data.skills.join(", ") : (data.skills || ""),
    experience: experienceText,
    education: educationText,
    projects: projectsText
  };
};
