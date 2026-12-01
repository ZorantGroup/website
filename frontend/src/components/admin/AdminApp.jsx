import { useEffect } from "react";
import { isAdmin, isHrAdmin, loginUrl, signOut } from "../../lib/auth";
import useAuth from "../../lib/useAuth";
import AdminClients from "./AdminClients";
import AdminDashboard from "./AdminDashboard";
import AdminLayout from "./AdminLayout";
import AdminQuoteDetail from "./AdminQuoteDetail";
import AdminQuotes from "./AdminQuotes";
import AdminHrms from "./AdminHrms";
import AdminCareers from "./AdminCareers";
import AdminCareerApplicants from "./AdminCareerApplicants";
import { Card, EmptyState } from "./AdminUi";
import { outlineButton } from "./adminFormat";

// Entry point for every /admin/* URL. Guards access, then picks the page.
export default function AdminApp() {
  const user = useAuth();
  const path = window.location.pathname.replace(/\/+$/, "");
  // Check access before opening any admin page. The backend also checks access for safety.

  useEffect(() => {
    if (!user) window.location.replace(loginUrl(path + window.location.search));
  }, [user, path]);

  if (!user) return null;

  if (!isAdmin(user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F9] p-4">
        <Card className="w-full max-w-md">
          <EmptyState icon="⛔" title="Admins only" text={`You're logged in as ${user.email}, which is not an admin account.`}>
            <div className="mt-5 flex gap-2">
              <a href="/" className={outlineButton}>Go to website</a>
              <button
                type="button"
                className={outlineButton}
                onClick={async () => {
                  await signOut();
                  window.location.href = loginUrl("/admin");
                }}
              >
                Log in as admin
              </button>
            </div>
          </EmptyState>
        </Card>
      </div>
    );
  }

  if (path === "/admin/hrms/salaries" && !isHrAdmin(user)) {
    window.location.replace("/admin/hrms");
    return null;
  }

  let page;
  const detail = path.match(/^\/admin\/quotes\/([^/]+)$/);
  const careerApplicants = path.match(/^\/admin\/careers\/([^/]+)\/applicants$/);
  if (careerApplicants) {
    page = <AdminCareerApplicants id={decodeURIComponent(careerApplicants[1])} />;
  } else if (detail) {
    page = <AdminQuoteDetail id={decodeURIComponent(detail[1])} />;
  } else if (path === "/admin/quotes") {
    page = <AdminQuotes />;
  } else if (path === "/admin/clients") {
    page = <AdminClients />;
  } else if (path === "/admin/careers") {
    page = <AdminCareers />;
  } else if (path === "/admin/hrms" || path === "/admin/hrms/overview") {
    page = <AdminHrms section="overview" />;
  } else if (path === "/admin/hrms/employees") {
    page = <AdminHrms section="employees" />;
  } else if (path === "/admin/hrms/salaries") {
    page = <AdminHrms section="salaries" />;
  } else if (path === "/admin") {
    page = <AdminDashboard user={user} />;
  } else {
    page = (
      <Card>
        <EmptyState icon="?" title="Page not found">
          <a href="/admin" className={`mt-4 ${outlineButton}`}>← Dashboard</a>
        </EmptyState>
      </Card>
    );
  }

  return <AdminLayout user={user}>{page}</AdminLayout>;
}
