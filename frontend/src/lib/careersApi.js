const KEY = "zorant_demo_careers";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
const write = (jobs) => localStorage.setItem(KEY, JSON.stringify(jobs));

export const getCareerJobs = () => read();
export const getPublishedCareerJobs = () => read().filter((job) => job.published);
export function saveCareerJob(job) {
  const jobs = read();
  const next = { ...job, id: job.id || `job_${Date.now()}`, updatedAt: new Date().toISOString() };
  const index = jobs.findIndex((item) => item.id === next.id);
  if (index === -1) jobs.unshift(next); else jobs[index] = next;
  write(jobs);
  return next;
}
export function deleteCareerJob(id) { write(read().filter((job) => job.id !== id)); }

const APPLICATIONS_KEY = "zorant_demo_career_applications";
const readApplications = () => { try { return JSON.parse(localStorage.getItem(APPLICATIONS_KEY) || "[]"); } catch { return []; } };
export const getCareerApplications = () => {
  const applications = readApplications();
  const jobs = read();
  if (!jobs.length) return applications;
  const seeded = jobs.map((job, index) => ({
    id: `demo_application_${job.id}`,
    roleId: job.id,
    roleTitle: job.title,
    name: index % 2 ? "Rahul Sen" : "Ananya Sharma",
    phone: index % 2 ? "+91 90070 45566" : "+91 98765 43210",
    email: index % 2 ? "rahul.sen@example.com" : "ananya.sharma@example.com",
    address: index % 2 ? "Salt Lake, Kolkata" : "Ballygunge, Kolkata",
    resumeName: index % 2 ? "rahul-sen-resume.pdf" : "ananya-sharma-resume.pdf",
    submittedAt: new Date().toISOString(),
    status: "New",
    demo: true,
  }));
  const names = ["Priya Das", "Arjun Mehta", "Moumita Roy", "Karan Gupta", "Sneha Iyer", "Vikram Bose", "Riya Nair", "Aditya Paul"];
  const extra = names.map((name, index) => ({
    id: `demo_extra_application_${index}`,
    roleId: jobs[index % jobs.length].id,
    roleTitle: jobs[index % jobs.length].title,
    name,
    phone: `+91 98${String(100000 + index * 731).slice(-8)}`,
    email: `${name.toLowerCase().replaceAll(" ", ".")}@example.com`,
    address: index % 2 ? "New Town, Kolkata" : "Howrah, West Bengal",
    resumeName: `${name.toLowerCase().replaceAll(" ", "-")}-resume.pdf`,
    submittedAt: new Date(Date.now() - index * 86400000).toISOString(),
    status: ["New", "Shortlisted", "Interview scheduled", "Selected"][index % 4],
    demo: true,
  }));
  const existingIds = new Set(applications.map((item) => item.id));
  const additions = [...seeded, ...extra].filter((item) => !existingIds.has(item.id));
  if (additions.length) localStorage.setItem(APPLICATIONS_KEY, JSON.stringify([...applications, ...additions]));
  return [...applications, ...additions];
};
export function saveCareerApplication(application) {
  const applications = readApplications();
  const next = { ...application, id: `application_${Date.now()}`, submittedAt: new Date().toISOString(), status: "New" };
  localStorage.setItem(APPLICATIONS_KEY, JSON.stringify([next, ...applications]));
  return next;
}
export function createDemoCareerApplication() {
  return saveCareerApplication({ roleId: "demo-role", roleTitle: "Frontend Developer", name: "Ananya Sharma", phone: "+91 98765 43210", email: "ananya.sharma@example.com", address: "Kolkata, West Bengal", resumeName: "ananya-sharma-resume.pdf" });
}
