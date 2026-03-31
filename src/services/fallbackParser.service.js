export function fallbackParser(text) {
  text = text.replace(/\r/g, "");

  // ============ STEP 1: EXTRACT NAME (First non-email, non-link line) ============
  let name = "";
  const firstLines = text.split('\n').slice(0, 10);
  for (const line of firstLines) {
    const cleaned = line.trim();
    if (cleaned.length > 2 && cleaned.length < 50 && 
        !/@|http|linkedin|github|resume|portfolio|cv\b/.test(cleaned) &&
        /^[A-Za-z\s\.]+$/.test(cleaned)) {
      name = cleaned;
      break;
    }
  }

  // ============ STEP 2: EXTRACT EMAIL ============
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const email = emailMatch ? emailMatch[1] : "";

  // ============ STEP 3: EXTRACT PHONE ============
  const phoneMatch = text.match(/(\+\d{1,3}[\s-]?\d{1,14})/);
  const phone = phoneMatch ? phoneMatch[1] : "";

  // ============ STEP 4: EXTRACT LOCATION ============
  const locationMatch = text.match(/(Bangalore|Bengaluru|Karnataka|Hyderabad|Chennai|Mumbai|Delhi|Pune|India)/i);
  const location = locationMatch ? locationMatch[1] : "";

  // ============ STEP 5: EXTRACT EDUCATION ============
  let education = [];
  const eduMatches = text.match(/(Master of Computer Applications|Bachelor of Computer Applications|M\.?C\.?A\.?|B\.?C\.?A\.?|Master of|Bachelor of)[^\n]*/gi);
  if (eduMatches) {
    education = eduMatches.slice(0, 3).map(edu => ({
      degree: edu.trim(),
      school: "",
      year: ""
    })).filter(e => e.degree.length > 2);
  }

  // ============ STEP 6: EXTRACT SKILLS ============
  let skills = [];
  
  // Common tech skills database - NO SPECIAL CHARS, will escape during regex
  const skillsDB = [
    "Java", "JavaScript", "TypeScript", "Python", "Kotlin", "Groovy", "Scala",
    "React", "Vue", "Angular", "Node.js", "Express", "Django", "Flask",
    "Spring Boot", "Spring Framework", "Hibernate", "JPA",
    "HTML5", "CSS3", "Tailwind", "Bootstrap", "SASS", "LESS",
    "MySQL", "PostgreSQL", "MongoDB", "Redis", "Oracle", "SQL Server",
    "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Jenkins",
    "Git", "GitHub", "GitLab", "Bitbucket", "SVN",
    "REST API", "GraphQL", "SOAP", "OAuth 2.0", "JWT",
    "Agile", "Scrum", "Kanban", "JIRA", "Confluence",
    "JUnit", "Pytest", "Jest", "Mocha", "Selenium",
    "Linux", "Windows", "Mac", "Unix",
    "Microservices", "RBAC", "MVC", "MVP", "MVVM",
    "Swagger", "Postman", "Insomnia",
    "Kafka", "RabbitMQ", "Apache", "Nginx",
    "GitHub Copilot", "AI-Assisted Development"
  ];

  // Look for skills in the entire text - ESCAPE special chars
  const foundSkills = new Set();
  for (const skill of skillsDB) {
    // Escape special regex characters
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      if (new RegExp(`\\b${escapedSkill}\\b`, 'i').test(text)) {
        foundSkills.add(skill);
      }
    } catch (e) {
      // Skip if regex fails
      continue;
    }
  }
  skills = Array.from(foundSkills);

  // ============ STEP 7: EXTRACT EXPERIENCE ============
  let experience = [];
  
  // Look for company | role pattern
  const companyRoleMatches = text.match(/([A-Z][A-Za-z0-9\s\-\.&]{0,50})\s*\|\s*([A-Z][A-Za-z\s\-()]{5,80}?)(?=\n|$)/g);
  if (companyRoleMatches) {
    experience = companyRoleMatches.map(match => {
      const [company, role] = match.split('|').map(s => s.trim());
      return {
        company: company || "",
        role: role || "",
        duration: ""
      };
    }).filter(e => e.role && e.role.length > 2);
  }

  // Fallback: Extract job titles if no company|role pattern found
  if (experience.length === 0) {
    const jobPatterns = [
      /(?:ENGINEER|DEVELOPER|ANALYST|MANAGER|INTERN|ARCHITECT|OFFICER|SPECIALIST|LEAD|DIRECTOR)\s*\(([^)]+)\)/g,
      /(?:ENGINEER|DEVELOPER|ANALYST|MANAGER|INTERN|ARCHITECT|OFFICER|SPECIALIST|LEAD|DIRECTOR)[A-Za-z\s\-()]*/g
    ];
    
    for (const pattern of jobPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null && experience.length < 5) {
        const roleText = match[0].trim();
        if (roleText.length > 3) {
          experience.push({
            company: "",
            role: roleText,
            duration: ""
          });
        }
      }
      if (experience.length > 0) break;
    }
  }

  // ============ STEP 8: EXTRACT PROJECTS ============
  let projects = [];
  
  // Look for common project patterns
  const projectPatterns = [
    /(?:JobPortal[A-Za-z]*|Automated[^\n]*Generation|NER Dashboard[^\n]*|ED Space[^\n]*)[^\|]*/gi,
    /Project:\s*([^\n]+)/gi
  ];

  const foundProjects = new Set();
  for (const pattern of projectPatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const projectTitle = match[0].replace('Project:', '').trim();
      if (projectTitle.length > 5 && projectTitle.length < 200 && !projectTitle.match(/^http|^www|github|link/i)) {
        foundProjects.add(projectTitle);
      }
    }
  }
  
  projects = Array.from(foundProjects).slice(0, 5).map(title => ({
    title: title,
    description: "",
    technologies: []
  }));

  // ============ RETURN ============
  return {
    name,
    email,
    phone,
    location,
    skills,
    experience,
    education,
    projects
  };
}