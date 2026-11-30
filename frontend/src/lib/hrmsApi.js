import { request } from "./api";

const EVENT = "zorant-hrms-change";

// Refresh HRMS screens after a save made in this tab.
const emit = () => window.dispatchEvent(new Event(EVENT));

// The API may return either an array or an object containing the named list.
const list = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);

export const today = () => new Date().toLocaleDateString("en-CA");
export const monthKey = () => today().slice(0, 7);

// Poll because the cPanel deployment does not use live socket connections.
export function subscribeHrms(callback) {
  const timer = window.setInterval(callback, 30000);
  window.addEventListener("focus", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export async function getEmployees() {
  return list(await request("GET", "/admin/hrms/employees"), "employees");
}

export async function saveEmployee(employee) {
  const result = employee.id
    ? await request("PATCH", `/admin/hrms/employees/${employee.id}`, employee)
    : await request("POST", "/admin/hrms/employees", employee);
  emit();
  return result;
}

export async function deleteEmployee(id) {
  const result = await request("DELETE", `/admin/hrms/employees/${id}`);
  emit();
  return result;
}

export async function getAttendance() {
  return list(await request("GET", "/admin/hrms/attendance"), "attendance");
}

export async function saveAttendance(record) {
  const result = record.id
    ? await request("PATCH", `/admin/hrms/attendance/${record.id}`, record)
    : await request("POST", "/admin/hrms/attendance", record);
  emit();
  return result;
}

export async function deleteAttendance(id) {
  const result = await request("DELETE", `/admin/hrms/attendance/${id}`);
  emit();
  return result;
}

export async function getLeaves() {
  return list(await request("GET", "/admin/hrms/leaves"), "leaves");
}

export async function saveLeave(record) {
  const result = record.id
    ? await request("PATCH", `/admin/hrms/leaves/${record.id}`, record)
    : await request("POST", "/admin/hrms/leaves", record);
  emit();
  return result;
}

export async function deleteLeave(id) {
  const result = await request("DELETE", `/admin/hrms/leaves/${id}`);
  emit();
  return result;
}

export async function getSalaries() {
  return list(await request("GET", "/admin/hrms/salaries"), "salaries");
}

export async function saveSalary(record) {
  const result = record.id
    ? await request("PATCH", `/admin/hrms/salaries/${record.id}`, record)
    : await request("POST", "/admin/hrms/salaries", record);
  emit();
  return result;
}

export async function deleteSalary(id) {
  const result = await request("DELETE", `/admin/hrms/salaries/${id}`);
  emit();
  return result;
}

export const getHrmsOverview = () => request("GET", "/admin/hrms/overview");
