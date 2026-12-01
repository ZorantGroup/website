import { useCallback, useEffect, useMemo, useState } from "react";
import {
  deleteAttendance, deleteEmployee, deleteLeave, deleteSalary, getAttendance, getEmployees,
  getHrmsOverview, getLeaves, getSalaries, monthKey, saveAttendance, saveEmployee, saveLeave,
  saveSalary, subscribeHrms, today,
} from "../../lib/hrmsApi";
import { getCurrentUser, initials, isHrAdmin } from "../../lib/auth";
import { Card, EmptyState, ErrorBox, PageHeader, Spinner } from "./AdminUi";
import { formatDate, goldButton, inputClass, outlineButton } from "./adminFormat";

const money = (value) => (value === null || value === undefined ? "—" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0));
const canSeeSalary = () => isHrAdmin(getCurrentUser());
const employeeName = (employees, id) => employees.find((e) => e.id === id)?.name || "Unknown employee";
const emptyEmployee = { id: "", name: "", email: "", phone: "", department: "", designation: "", joiningDate: today(), salary: "", status: "Active" };

const badgeStyles = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-200", Inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  Present: "bg-emerald-50 text-emerald-700 ring-emerald-200", Absent: "bg-rose-50 text-rose-700 ring-rose-200",
  "Half-day": "bg-amber-50 text-amber-700 ring-amber-200", "On leave": "bg-violet-50 text-violet-700 ring-violet-200",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200", Approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-200", Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function Badge({ children }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${badgeStyles[children] || badgeStyles.Inactive}`}>{children}</span>;
}

function Modal({ title, children, onClose, narrow = false }) {
  useEffect(() => {
    const key = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", key); document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close dialog" className="absolute inset-0 bg-[#0B2635]/55" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className={`relative max-h-[90vh] w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl ${narrow ? "max-w-lg" : "max-w-2xl"}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
          <h2 className="text-base font-bold text-[#112B3C]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-md text-xl text-slate-400 hover:bg-slate-100">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) { return <label className="block text-xs font-semibold text-slate-600"><span className="mb-1.5 block">{label}</span>{children}</label>; }
function DeleteDialog({ title, message, onCancel, onConfirm, busy }) {
  return <Modal title={title} onClose={onCancel}><div className="p-5"><div className="flex gap-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">!</span><div><p className="text-sm font-semibold text-[#112B3C]">Are you sure?</p><p className="mt-1 text-sm leading-6 text-slate-600">{message}</p></div></div><div className="mt-6 flex justify-end gap-2"><button type="button" className={outlineButton} onClick={onCancel} disabled={busy}>Cancel</button><button type="button" onClick={onConfirm} disabled={busy} className="inline-flex items-center justify-center rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Deleting…" : "Delete"}</button></div></div></Modal>;
}
function Actions({ onView, onEdit, onDelete }) {
  return <div className="flex items-center justify-end gap-1"><button className="rounded px-2 py-1 text-xs font-semibold text-[#B58A45] hover:bg-[#FBF8F2]" onClick={onView}>View</button><button className="rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100" onClick={onEdit}>Edit</button><button className="rounded px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50" onClick={onDelete}>Delete</button></div>;
}

function useHrmsData(loader) {
  const [data, setData] = useState(null); const [error, setError] = useState("");
  const load = useCallback(() => loader().then(setData).catch((e) => setError(e.message)), [loader]);
  useEffect(() => { load(); return subscribeHrms(load); }, [load]);
  return { data, error, load };
}

function Overview() {
  const { data, error } = useHrmsData(getHrmsOverview);
  if (error) return <ErrorBox>{error}</ErrorBox>; if (!data) return <Spinner label="Loading HRMS overview…" />;
  const tiles = [
    ["Total employees", data.totalEmployees, "Active team members", "/admin/hrms/employees"],
    ["Today's attendance", data.attendanceCount, "Present and half-day", "/admin/hrms/attendance"],
    ["Employees on leave", data.onLeave, "Approved leave today", "/admin/hrms/leaves"],
    ["Monthly salary", money(data.monthlySalary), "Current month summary", "/admin/hrms/salaries"],
  ].filter(([label]) => label !== "Monthly salary" || data.monthlySalary !== null);
  return <div className="space-y-5"><PageHeader eyebrow="Human resources" title="HRMS Overview" />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{tiles.map(([label, value, hint, href]) => <a key={label} href={href} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-[#C79B50] hover:shadow-[0_10px_25px_rgba(16,45,61,0.06)]"><p className="text-xs font-bold uppercase tracking-[1.5px] text-slate-500">{label}</p><p className="mt-2 font-heading text-2xl font-bold text-[#112B3C]">{value}</p><p className="mt-1 text-xs text-slate-400">{hint}</p></a>)}</div>
    <div className="grid gap-5 lg:grid-cols-2"><Card><div className="border-b border-slate-100 px-5 py-3"><h2 className="text-sm font-bold uppercase tracking-[1.5px]">Today's attendance</h2></div><ul className="divide-y divide-slate-100">{data.attendance.map((a) => <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm"><span className="truncate font-semibold">{employeeName(data.active, a.employeeId)}</span><Badge>{a.status}</Badge></li>)}</ul></Card>
      <Card><div className="border-b border-slate-100 px-5 py-3"><h2 className="text-sm font-bold uppercase tracking-[1.5px]">Recent leave requests</h2></div><ul className="divide-y divide-slate-100">{data.recentLeaves.map((l) => <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{employeeName(data.active, l.employeeId)}</p><p className="text-xs text-slate-500">{l.type} · {formatDate(l.startDate)}</p></div><Badge>{l.status}</Badge></li>)}</ul></Card></div>
  </div>;
}

function EmployeeForm({ initial, mode, onClose }) {
  const [form, setForm] = useState(initial || emptyEmployee); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState(""); const readOnly = mode === "view";
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const submit = async (e) => { e.preventDefault(); setSaving(true); setFormError(""); try { const { salary, ...rest } = form; await saveEmployee(canSeeSalary() ? { ...rest, salary: salary === "" || salary === null ? null : Number(salary) } : rest); onClose(); } catch (err) { setFormError(err.message || "Couldn't save the employee. Please try again."); } finally { setSaving(false); } };
  return <form onSubmit={submit} className="p-5">{formError && <div className="mb-4"><ErrorBox>{formError}</ErrorBox></div>}<div className="grid gap-4 sm:grid-cols-2">
    {initial?.id && <Field label="Employee ID"><input readOnly value={form.id} className={inputClass} /></Field>}
    <Field label="Full name"><input required readOnly={readOnly} value={form.name} onChange={set("name")} className={inputClass} /></Field>
    <Field label="Email"><input required type="email" readOnly={readOnly} value={form.email} onChange={set("email")} className={inputClass} /></Field>
    <Field label="Phone number"><input required readOnly={readOnly} value={form.phone} onChange={set("phone")} className={inputClass} /></Field>
    <Field label="Department"><input required readOnly={readOnly} value={form.department} onChange={set("department")} className={inputClass} /></Field>
    <Field label="Designation"><input required readOnly={readOnly} value={form.designation} onChange={set("designation")} className={inputClass} /></Field>
    <Field label="Joining date"><input required type="date" readOnly={readOnly} value={form.joiningDate} onChange={set("joiningDate")} className={inputClass} /></Field>
    {canSeeSalary() && <Field label="Monthly salary"><input min="0" type="number" readOnly={readOnly} value={form.salary ?? ""} onChange={set("salary")} className={inputClass} /></Field>}
    <Field label="Status"><select disabled={readOnly} value={form.status} onChange={set("status")} className={inputClass}><option>Active</option><option>Inactive</option></select></Field>
  </div><div className="mt-5 flex justify-end gap-2"><button type="button" className={outlineButton} onClick={onClose}>{readOnly ? "Close" : "Cancel"}</button>{!readOnly && <button disabled={saving} className={goldButton}>{saving ? "Saving…" : "Save employee"}</button>}</div></form>;
}

function EmployeeDetails({ employee, onClose }) {
  const details = [
    ["Employee ID", employee.id], ["Department", employee.department],
    ["Designation", employee.designation], ["Joining date", formatDate(employee.joiningDate)],
    ["Email", employee.email], ["Phone number", employee.phone],
    ["Monthly salary", money(employee.salary)],
  ].filter(([label]) => label !== "Monthly salary" || canSeeSalary());
  return <div className="p-4 sm:p-5"><div className="flex items-center rounded-xl bg-[#F8F6F1] p-3 sm:p-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F6D9A6] via-[#C79B50] to-[#7E5A2A] p-[2px] sm:h-14 sm:w-14"><span className="flex h-full w-full items-center justify-center rounded-full bg-[#12344A] font-heading text-sm font-bold text-[#F3D19A] sm:text-base">{initials(employee.name)}</span></span><div className="ml-3 min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate text-base font-bold text-[#112B3C] sm:text-lg">{employee.name}</h3><Badge>{employee.status}</Badge></div><p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">{employee.designation} · {employee.department}</p></div></div><dl className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">{details.map(([label, value]) => <div key={label} className={`rounded-lg border border-slate-100 bg-white px-3 py-2.5 sm:px-4 sm:py-3 ${label === "Email" ? "col-span-2" : ""}`}><dt className="text-[9px] font-bold uppercase tracking-[1px] text-slate-400 sm:text-[10px]">{label}</dt><dd className="mt-0.5 break-words text-xs font-semibold text-[#112B3C] sm:text-sm">{value || "—"}</dd></div>)}</dl><div className="mt-4 flex justify-end"><button type="button" className={outlineButton} onClick={onClose}>Close</button></div></div>;
}

function Employees() {
  const { data, error } = useHrmsData(getEmployees); const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [dialog, setDialog] = useState(null); const [deleting, setDeleting] = useState(null); const [deleteBusy, setDeleteBusy] = useState(false);
  const visible = useMemo(() => (data || []).filter((e) => (!status || e.status === status) && (!search.trim() || [e.id, e.name, e.email, e.department, e.designation].some((v) => v.toLowerCase().includes(search.toLowerCase())))), [data, search, status]);
  const remove = async () => { setDeleteBusy(true); try { await deleteEmployee(deleting.id); setDeleting(null); } catch (err) { window.alert(err.message); } finally { setDeleteBusy(false); } };
  return <div className="space-y-5"><PageHeader eyebrow="HRMS" title="Employees"><button className={goldButton} onClick={() => setDialog({ mode: "add" })}>+ Add employee</button></PageHeader><div className="flex flex-wrap gap-2"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees" className={`${inputClass} max-w-xs`} /><select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} max-w-40`}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select></div><ErrorBox>{error}</ErrorBox>
    {!data ? <Card><Spinner /></Card> : visible.length === 0 ? <Card><EmptyState title="No employees found" /></Card> : <>
      <div className="space-y-3 md:hidden">{visible.map((e) => <article key={e.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-[#112B3C]">{e.name}</p><p className="mt-0.5 text-xs text-slate-400">{e.id}</p></div><Badge>{e.status}</Badge></div><dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3"><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Department</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{e.department}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Designation</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{e.designation}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Joined</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{formatDate(e.joiningDate)}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Salary</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{money(e.salary)}</dd></div></dl><div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3"><button className="rounded-md border border-[#C79B50]/60 px-2 py-2 text-xs font-semibold text-[#B58A45]" onClick={() => setDialog({ mode: "view", item: e })}>View</button><button className="rounded-md border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-600" onClick={() => setDialog({ mode: "edit", item: e })}>Edit</button><button className="rounded-md border border-rose-200 px-2 py-2 text-xs font-semibold text-rose-600" onClick={() => setDeleting(e)}>Delete</button></div></article>)}</div>
      <Card className="hidden overflow-hidden md:block"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Employee", "Contact", "Department", "Joined", "Salary", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visible.map((e) => <tr key={e.id} className="hover:bg-[#FBF8F2]"><td className="px-4 py-3"><p className="font-semibold">{e.name}</p><p className="text-xs text-slate-400">{e.id}</p></td><td className="px-4 py-3"><p>{e.email}</p><p className="text-xs text-slate-500">{e.phone}</p></td><td className="px-4 py-3"><p>{e.department}</p><p className="text-xs text-slate-500">{e.designation}</p></td><td className="px-4 py-3 whitespace-nowrap">{formatDate(e.joiningDate)}</td><td className="px-4 py-3 font-semibold whitespace-nowrap">{money(e.salary)}</td><td className="px-4 py-3"><Badge>{e.status}</Badge></td><td className="px-4 py-3"><Actions onView={() => setDialog({ mode: "view", item: e })} onEdit={() => setDialog({ mode: "edit", item: e })} onDelete={() => setDeleting(e)} /></td></tr>)}</tbody></table></div></Card>
    </>}
    {dialog && <Modal title={dialog.mode === "add" ? "Add employee" : dialog.mode === "view" ? "Employee profile" : "Edit employee"} onClose={() => setDialog(null)} narrow={dialog.mode === "view"}>{dialog.mode === "view" ? <EmployeeDetails employee={dialog.item} onClose={() => setDialog(null)} /> : <EmployeeForm initial={dialog.item} mode={dialog.mode} onClose={() => setDialog(null)} />}</Modal>}{deleting && <DeleteDialog title="Delete employee" message={`Deleting ${deleting.name} will also remove their attendance, leave, and salary records. This cannot be undone.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={deleteBusy} />}</div>;
}

function RecordForm({ type, initial, employees, onClose }) {
  const defaults = type === "attendance" ? { id: "", employeeId: employees[0]?.id || "", date: today(), status: "Present" } : type === "leave" ? { id: "", employeeId: employees[0]?.id || "", type: "Casual Leave", startDate: today(), endDate: today(), reason: "", status: "Pending" } : { id: "", employeeId: employees[0]?.id || "", month: monthKey(), amount: employees[0]?.salary || "", status: "Pending", paymentDate: "" };
  const [form, setForm] = useState(initial || defaults); const [saving, setSaving] = useState(false); const [formError, setFormError] = useState(""); const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const submit = async (e) => { e.preventDefault(); setSaving(true); setFormError(""); try { if (type === "attendance") await saveAttendance(form); else if (type === "leave") await saveLeave(form); else await saveSalary({ ...form, amount: Number(form.amount) }); onClose(); } catch (err) { setFormError(err.message || "Couldn't save. Please try again."); } finally { setSaving(false); } };
  return <form onSubmit={submit} className="p-5">{formError && <div className="mb-4"><ErrorBox>{formError}</ErrorBox></div>}<div className="grid gap-4 sm:grid-cols-2"><Field label="Employee"><select required value={form.employeeId} onChange={(e) => { set("employeeId")(e); if (type === "salary" && !initial) { const employee = employees.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, employeeId: e.target.value, amount: employee?.salary || "" })); } }} className={inputClass}>{employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}</select></Field>
    {type === "attendance" && <><Field label="Date"><input required type="date" value={form.date} onChange={set("date")} className={inputClass} /></Field><Field label="Status"><select value={form.status} onChange={set("status")} className={inputClass}>{["Present", "Absent", "Half-day", "On leave"].map((x) => <option key={x}>{x}</option>)}</select></Field></>}
    {type === "leave" && <><Field label="Leave type"><select value={form.type} onChange={set("type")} className={inputClass}>{["Casual Leave", "Sick Leave", "Earned Leave", "Unpaid Leave"].map((x) => <option key={x}>{x}</option>)}</select></Field><Field label="Start date"><input required type="date" value={form.startDate} onChange={set("startDate")} className={inputClass} /></Field><Field label="End date"><input required min={form.startDate} type="date" value={form.endDate} onChange={set("endDate")} className={inputClass} /></Field><Field label="Status"><select value={form.status} onChange={set("status")} className={inputClass}><option>Pending</option><option>Approved</option><option>Rejected</option></select></Field><div className="sm:col-span-2"><Field label="Reason"><textarea required rows="3" value={form.reason} onChange={set("reason")} className={inputClass} /></Field></div></>}
    {type === "salary" && <><Field label="Month"><input required type="month" value={form.month} onChange={set("month")} className={inputClass} /></Field><Field label="Amount"><input required min="0" type="number" value={form.amount} onChange={set("amount")} className={inputClass} /></Field><Field label="Status"><select value={form.status} onChange={set("status")} className={inputClass}><option>Pending</option><option>Paid</option></select></Field><Field label="Payment date"><input type="date" value={form.paymentDate} onChange={set("paymentDate")} className={inputClass} /></Field></>}
  </div><div className="mt-5 flex justify-end gap-2"><button type="button" className={outlineButton} onClick={onClose}>Cancel</button><button disabled={saving} className={goldButton}>{saving ? "Saving…" : "Save record"}</button></div></form>;
}

function Records({ type }) {
  const configs = {
    attendance: { title: "Attendance", add: "Mark attendance", loader: getAttendance, remove: deleteAttendance },
    leave: { title: "Leave Management", add: "Add leave", loader: getLeaves, remove: deleteLeave },
    salary: { title: "Salary Management", add: "Add payment", loader: getSalaries, remove: deleteSalary },
  }; const config = configs[type]; const { data, error } = useHrmsData(config.loader); const { data: employees } = useHrmsData(getEmployees); const [dialog, setDialog] = useState(null); const [deleting, setDeleting] = useState(null); const [deleteBusy, setDeleteBusy] = useState(false); const [date, setDate] = useState(type === "attendance" ? today() : type === "salary" ? monthKey() : ""); const [person, setPerson] = useState("");
  const visible = (data || []).filter((r) => (!person || r.employeeId === person) && (!date || (type === "attendance" ? r.date === date : type === "salary" ? r.month === date : r.startDate <= date && r.endDate >= date)));
  const remove = async () => { setDeleteBusy(true); try { await config.remove(deleting.id); setDeleting(null); } catch (err) { window.alert(err.message); } finally { setDeleteBusy(false); } };
  return <div className="space-y-5"><PageHeader eyebrow="HRMS" title={config.title}><button className={goldButton} onClick={() => setDialog({})}>+ {config.add}</button></PageHeader><div className="flex flex-wrap gap-2">{type !== "leave" && <input type={type === "salary" ? "month" : "date"} value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} max-w-44`} />}{type === "leave" && <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter leave by date" className={`${inputClass} max-w-44`} />}<select value={person} onChange={(e) => setPerson(e.target.value)} className={`${inputClass} max-w-xs`}><option value="">All employees</option>{(employees || []).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>{date && <button className={outlineButton} onClick={() => setDate("")}>Clear date</button>}</div><ErrorBox>{error}</ErrorBox>
    {!data || !employees ? <Card><Spinner /></Card> : visible.length === 0 ? <Card><EmptyState title="No records found" /></Card> : <>
      <div className="space-y-3 md:hidden">{visible.map((r) => <article key={r.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-start justify-between gap-3"><p className="text-sm font-bold text-[#112B3C]">{employeeName(employees, r.employeeId)}</p><Badge>{r.status}</Badge></div><dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3">{type === "attendance" && <div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Date</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{formatDate(r.date)}</dd></div>}{type === "leave" && <><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Leave type</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{r.type}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Dates</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{formatDate(r.startDate)} – {formatDate(r.endDate)}</dd></div><div className="col-span-2"><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Reason</dt><dd className="mt-0.5 text-xs leading-5 text-slate-600">{r.reason}</dd></div></>}{type === "salary" && <><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Month</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{new Date(`${r.month}-02`).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Amount</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{money(r.amount)}</dd></div><div><dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Payment date</dt><dd className="mt-0.5 text-xs font-semibold text-slate-700">{formatDate(r.paymentDate)}</dd></div></>}</dl><div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3"><button className="rounded-md border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-600" onClick={() => setDialog({ item: r })}>Edit</button><button className="rounded-md border border-rose-200 px-2 py-2 text-xs font-semibold text-rose-600" onClick={() => setDeleting(r)}>Delete</button></div></article>)}</div>
      <Card className="hidden overflow-hidden md:block"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{(type === "attendance" ? ["Employee", "Date", "Status", ""] : type === "leave" ? ["Employee", "Leave", "Dates", "Reason", "Status", ""] : ["Employee", "Month", "Amount", "Status", "Payment date", ""]).map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visible.map((r) => <tr key={r.id} className="hover:bg-[#FBF8F2]"><td className="px-4 py-3 font-semibold">{employeeName(employees, r.employeeId)}</td>{type === "attendance" && <><td className="px-4 py-3">{formatDate(r.date)}</td><td className="px-4 py-3"><Badge>{r.status}</Badge></td></>}{type === "leave" && <><td className="px-4 py-3">{r.type}</td><td className="px-4 py-3 whitespace-nowrap">{formatDate(r.startDate)} – {formatDate(r.endDate)}</td><td className="max-w-xs px-4 py-3 text-slate-600">{r.reason}</td><td className="px-4 py-3"><Badge>{r.status}</Badge></td></>}{type === "salary" && <><td className="px-4 py-3">{new Date(`${r.month}-02`).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</td><td className="px-4 py-3 font-semibold">{money(r.amount)}</td><td className="px-4 py-3"><Badge>{r.status}</Badge></td><td className="px-4 py-3">{formatDate(r.paymentDate)}</td></>}<td className="px-4 py-3"><div className="flex justify-end gap-1"><button className="rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100" onClick={() => setDialog({ item: r })}>Edit</button><button className="rounded px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50" onClick={() => setDeleting(r)}>Delete</button></div></td></tr>)}</tbody></table></div></Card>
    </>}{dialog && employees && <Modal title={dialog.item ? `Edit ${type} record` : config.add} onClose={() => setDialog(null)}><RecordForm type={type} initial={dialog.item} employees={employees.filter((e) => e.status === "Active" || e.id === dialog.item?.employeeId)} onClose={() => setDialog(null)} /></Modal>}{deleting && <DeleteDialog title={`Delete ${type} record`} message={`This ${type} record for ${employeeName(employees || [], deleting.employeeId)} will be permanently removed.`} onCancel={() => setDeleting(null)} onConfirm={remove} busy={deleteBusy} />}</div>;
}

export default function AdminHrms({ section = "overview" }) {
  if (section === "employees") return <Employees />;
  if (section === "attendance") return <Records type="attendance" />;
  if (section === "leaves") return <Records type="leave" />;
  if (section === "salaries") return <Records type="salary" />;
  return <Overview />;
}
