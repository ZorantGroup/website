import { request, upload } from "./api";

// Careers: published jobs (public), applications with resume upload, and admin management.
// Backend: Django `careers` app. Ids look like "job_…" and "app_…".

const EVENT = "zorant-careers-change";
const emit = () => window.dispatchEvent(new Event(EVENT));
export function subscribeCareers(callback) {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

// ---------- public ----------
export const getPublishedCareerJobs = () => request("GET", "/careers");

// application: { jobId, name, phone, email, address, resume: File }
export async function submitCareerApplication({ jobId, resume, ...fields }) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value ?? ""));
  form.append("resume", resume);
  return upload(`/careers/${encodeURIComponent(jobId)}/applications`, form);
}

export const getMyApplications = () => request("GET", "/applications/mine");

// ---------- admin: jobs ----------
export const getCareerJobs = () => request("GET", "/admin/careers");

export async function saveCareerJob(job) {
  const { id, ...fields } = job;
  const body = { title: fields.title, type: fields.type, experience: fields.experience, location: fields.location, salary: fields.salary, summary: fields.summary, published: Boolean(fields.published) };
  const result = id
    ? await request("PATCH", `/admin/careers/${encodeURIComponent(id)}`, body)
    : await request("POST", "/admin/careers", body);
  emit();
  return result;
}

export async function deleteCareerJob(id) {
  const result = await request("DELETE", `/admin/careers/${encodeURIComponent(id)}`);
  emit();
  return result;
}

// ---------- admin: applications ----------
export const getCareerApplications = (jobId) =>
  request("GET", jobId ? `/admin/careers/${encodeURIComponent(jobId)}/applications` : "/admin/careers/applications");

// Saves status and interview details only. Never emails the applicant.
export async function updateCareerApplication(id, { status, interview }) {
  const result = await request("PATCH", `/admin/careers/applications/${encodeURIComponent(id)}`, { status, interview });
  emit();
  return result;
}

// Explicit action: saves the message and emails it to the applicant.
export async function sendApplicantMessage(id, text) {
  const result = await request("POST", `/admin/careers/applications/${encodeURIComponent(id)}/messages`, { text });
  emit();
  return result;
}

export const resumeUrl = (id, inline = false) =>
  `/api/admin/careers/applications/${encodeURIComponent(id)}/resume${inline ? "?inline=1" : ""}`;
