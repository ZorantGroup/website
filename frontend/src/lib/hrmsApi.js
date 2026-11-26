import { getCurrentUser, isAdmin } from "./auth";

const KEY = "zorant_demo_hrms";
const EVENT = "zorant-hrms-change";
const wait = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));
const today = () => new Date().toLocaleDateString("en-CA");
const monthKey = () => today().slice(0, 7);

const employees = [
  ["ZE-1001", "Rahul Sen", "rahul.sen@zorant.com", "+91 98301 41001", "Engineering", "Senior Developer", "2022-04-11", 78000, "Active"],
  ["ZE-1002", "Priya Das", "priya.das@zorant.com", "+91 98301 41002", "Design", "UI/UX Designer", "2023-01-16", 62000, "Active"],
  ["ZE-1003", "Arjun Ghosh", "arjun.ghosh@zorant.com", "+91 98301 41003", "Sales", "Business Manager", "2021-08-02", 72000, "Active"],
  ["ZE-1004", "Sneha Roy", "sneha.roy@zorant.com", "+91 98301 41004", "Marketing", "Marketing Executive", "2024-02-19", 48000, "Active"],
  ["ZE-1005", "Vikram Nair", "vikram.nair@zorant.com", "+91 98301 41005", "Engineering", "QA Engineer", "2023-07-10", 56000, "Active"],
  ["ZE-1006", "Mitali Bose", "mitali.bose@zorant.com", "+91 98301 41006", "Operations", "Office Administrator", "2022-11-21", 45000, "Inactive"],
].map(([id, name, email, phone, department, designation, joiningDate, salary, status]) => ({ id, name, email, phone, department, designation, joiningDate, salary, status }));

const seed = () => {
  const date = today();
  const month = monthKey();
  return {
    employees,
    attendance: employees.filter((e) => e.status === "Active").map((e, index) => ({ id: `AT-${index + 1}`, employeeId: e.id, date, status: ["Present", "Present", "Half-day", "On leave", "Absent"][index] || "Present" })),
    leaves: [
      { id: "LV-1001", employeeId: "ZE-1004", type: "Casual Leave", startDate: date, endDate: date, reason: "Personal appointment", status: "Approved" },
      { id: "LV-1002", employeeId: "ZE-1002", type: "Sick Leave", startDate: date, endDate: date, reason: "Medical rest", status: "Pending" },
      { id: "LV-1003", employeeId: "ZE-1005", type: "Earned Leave", startDate: date, endDate: date, reason: "Family function", status: "Rejected" },
    ],
    salaries: employees.filter((e) => e.status === "Active").map((e, index) => ({ id: `SL-${index + 1}`, employeeId: e.id, month, amount: e.salary, status: index < 3 ? "Paid" : "Pending", paymentDate: index < 3 ? `${month}-05` : "" })),
  };
};

const requireAdmin = () => {
  if (!isAdmin(getCurrentUser())) throw new Error("You need an admin account to do this.");
};

const read = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored?.employees && stored?.attendance && stored?.leaves && stored?.salaries) return stored;
  } catch { /* use seed */ }
  const data = seed();
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage may be blocked */ }
  return data;
};

const write = (data) => {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch { throw new Error("Couldn't save HRMS changes in this browser."); }
  window.dispatchEvent(new Event(EVENT));
};

const uid = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}`;
const collection = async (name) => { await wait(); requireAdmin(); return read()[name]; };
const save = async (name, item) => {
  await wait(); requireAdmin();
  const data = read();
  const index = data[name].findIndex((row) => row.id === item.id);
  if (index < 0) data[name].unshift(item); else data[name][index] = item;
  write(data); return item;
};
const remove = async (name, id) => {
  await wait(); requireAdmin();
  const data = read(); data[name] = data[name].filter((row) => row.id !== id); write(data);
};

export const subscribeHrms = (callback) => {
  const storage = (event) => (!event.key || event.key === KEY) && callback();
  window.addEventListener(EVENT, callback); window.addEventListener("storage", storage);
  return () => { window.removeEventListener(EVENT, callback); window.removeEventListener("storage", storage); };
};

export const getEmployees = () => collection("employees");
export const saveEmployee = (employee) => save("employees", { ...employee, id: employee.id || uid("ZE") });
export const deleteEmployee = async (id) => {
  await wait(); requireAdmin();
  const data = read();
  data.employees = data.employees.filter((e) => e.id !== id);
  data.attendance = data.attendance.filter((e) => e.employeeId !== id);
  data.leaves = data.leaves.filter((e) => e.employeeId !== id);
  data.salaries = data.salaries.filter((e) => e.employeeId !== id);
  write(data);
};

export const getAttendance = () => collection("attendance");
export const saveAttendance = (record) => save("attendance", { ...record, id: record.id || uid("AT") });
export const deleteAttendance = (id) => remove("attendance", id);
export const getLeaves = () => collection("leaves");
export const saveLeave = (record) => save("leaves", { ...record, id: record.id || uid("LV") });
export const deleteLeave = (id) => remove("leaves", id);
export const getSalaries = () => collection("salaries");
export const saveSalary = (record) => save("salaries", { ...record, id: record.id || uid("SL") });
export const deleteSalary = (id) => remove("salaries", id);

export async function getHrmsOverview() {
  await wait(); requireAdmin();
  const data = read(); const date = today(); const month = monthKey();
  const active = data.employees.filter((e) => e.status === "Active");
  const attendance = data.attendance.filter((a) => a.date === date);
  const leaveIds = new Set(data.leaves.filter((l) => l.status === "Approved" && l.startDate <= date && l.endDate >= date).map((l) => l.employeeId));
  return {
    totalEmployees: active.length,
    attendanceCount: attendance.filter((a) => a.status === "Present" || a.status === "Half-day").length,
    onLeave: leaveIds.size,
    monthlySalary: data.salaries.filter((s) => s.month === month).reduce((sum, s) => sum + Number(s.amount || 0), 0),
    recentLeaves: data.leaves.slice(0, 4), active, attendance,
  };
}

export { today, monthKey };
