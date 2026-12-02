// import About from "./components/About";
// import ContactCTA from "./components/ContactCTA";
// import Footer from "./components/Footer";
// import Header from "./components/Header";
// import Hero from "./components/Hero";
// import HostingServices from "./components/HostingServices";
// import Services from "./components/Services";
// import WorkProcess from "./components/WorkProcess";

// function App() {
//   const isHostingPage = window.location.pathname === "/hosting-services";
//   return <><Header/><main>{isHostingPage ? <HostingServices/> : <><Hero/><About/><Services/><WorkProcess/><ContactCTA/></>}</main><Footer/></>;
// }

// export default App;






import { lazy, Suspense } from "react";
import About from "./components/About";
import AboutPage from "./components/AboutPage";
import ContactCTA from "./components/ContactCTA";
import Footer from "./components/Footer";
import ChatAssistant from "./components/ChatAssistant";
import Header from "./components/Header";
import GetQuotePage from "./components/GetQuotePage";
import Hero, { SuiteBand } from "./components/Hero";
import HostingServices from "./components/HostingServices";
import Services from "./components/Services";
import WorkProcess from "./components/WorkProcess";
import LoginPage from "./components/auth/LoginPage";
import SignupPage from "./components/auth/SignupPage";
import MyQuotesPage from "./components/auth/MyQuotesPage";
import ForgotPasswordPage from "./components/auth/ForgotPasswordPage";
import ResetPasswordPage from "./components/auth/ResetPasswordPage";
import VerifyEmailPage from "./components/auth/VerifyEmailPage";
import ProfilePage from "./components/auth/ProfilePage";
import ClientOverviewPage from "./components/auth/ClientOverviewPage";
import HelpSupportPage from "./components/auth/HelpSupportPage";
import ContactPage from "./components/ContactPage";
import CareersPage from "./components/CareersPage";
import HomeCareers from "./components/HomeCareers";

// Admin portal is loaded only when an /admin URL is opened.
const AdminApp = lazy(() => import("./components/admin/AdminApp"));

function AdminLoading() {
  return <div className="flex min-h-screen items-center justify-center bg-[#F7F8F9] p-6" role="status" aria-live="polite"><div className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-center shadow-sm"><span className="mx-auto block h-7 w-7 animate-spin rounded-full border-2 border-[#C79B50] border-t-transparent" aria-hidden="true" /><p className="mt-3 text-sm font-semibold text-[#112B3C]">Loading admin portal…</p></div></div>;
}


function App() {
  const path = window.location.pathname;
  // This small path router keeps the site dependency-free and supports direct page refreshes.
  const isAuthPage = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password"].includes(path);
  const isClientPortalPage = ["/client", "/my-quotes", "/profile", "/get-a-quote", "/help-support"].includes(path);

  // Admin portal has its own layout (no public header/footer).
  if (path === "/admin" || path.startsWith("/admin/")) {
    return (
      <Suspense fallback={<AdminLoading />}>
        <AdminApp />
      </Suspense>
    );
  }

  let pageContent;

  if (path === "/about") {
    pageContent = <AboutPage />;
  } else if (path === "/hosting-services") {
    pageContent = <HostingServices />;
  } else if (path === "/get-a-quote") {
    pageContent = <GetQuotePage />;
  } else if (path === "/login") {
    pageContent = <LoginPage />;
  } else if (path === "/signup") {
    pageContent = <SignupPage />;
  } else if (path === "/verify-email") {
    pageContent = <VerifyEmailPage />;
  } else if (path === "/forgot-password") {
    pageContent = <ForgotPasswordPage />;
  } else if (path === "/reset-password") {
    pageContent = <ResetPasswordPage />;
  } else if (path === "/my-quotes") {
    pageContent = <MyQuotesPage />;
  } else if (path === "/profile") {
    pageContent = <ProfilePage />;
  } else if (path === "/client") {
    pageContent = <ClientOverviewPage />;
  } else if (path === "/help-support") {
    pageContent = <HelpSupportPage />;
  } else if (path === "/contact") {
    pageContent = <ContactPage />;
  } else if (path === "/careers") {
    pageContent = <CareersPage />;
  } else {
    pageContent = (
      <>
        <Hero />
        <About />
        <Services />
        <SuiteBand />
        <WorkProcess />
        <HomeCareers />
        <ContactCTA />
      </>
    );
  }

  return (
    <>
      <Header />
      <main>{pageContent}</main>
      {!isAuthPage && !isClientPortalPage && <Footer />}
      <ChatAssistant />
    </>
  );
}

export default App;
