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

// Admin portal is loaded only when an /admin URL is opened.
const AdminApp = lazy(() => import("./components/admin/AdminApp"));

function App() {
  const path = window.location.pathname;
  const isAuthPage = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password"].includes(path);

  // Admin portal has its own layout (no public header/footer).
  if (path === "/admin" || path.startsWith("/admin/")) {
    return (
      <Suspense fallback={null}>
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
  } else {
    pageContent = (
      <>
        <Hero />
        <About />
        <Services />
        <SuiteBand />
        <WorkProcess />
        <ContactCTA />
      </>
    );
  }

  return (
    <>
      <Header />
      <main>{pageContent}</main>
      {!isAuthPage && <Footer />}
      <ChatAssistant />
    </>
  );
}

export default App;
