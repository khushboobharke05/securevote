import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

function CheckAuth({ children }) {
  const location = useLocation();
  const { isAuthenticated, user, isLoading } = useSelector((state) => state.auth);
  console.log("Auth State:", { isAuthenticated, user, isLoading });

  // 1. ALWAYS wait for the backend. Do not rely on local storage existence.
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center font-bold text-cyan-600 animate-pulse">
        Verifying Session...
      </div>
    );
  }

  const role = user?.role?.toUpperCase();
  const isAuthPath = location.pathname.includes("/login") || location.pathname.includes("/register");
  const isAdminPath = location.pathname.startsWith("/admin");
  const isVoterPath = location.pathname.startsWith("/voter");
  const isErrorPath = location.pathname === "/unauthorized" || location.pathname === "/404";

  if (isErrorPath) {
    return <>{children}</>;
  }

  // 2. CASE: NOT AUTHENTICATED
  if (!isAuthenticated) {
    // If user is NOT on an auth page (login/reg), send them to login
    if (!isAuthPath) {
      return <Navigate to="/auth/login" />;
    }
    // If they ARE on an auth page, let them stay there
    return <>{children}</>;
  }

  // 3. CASE: AUTHENTICATED (Confirmed by Backend)
  
  // If they try to go to "/" or login/register while already logged in
  if (location.pathname === "/" || isAuthPath) {
    return role === "ADMIN" 
      ? <Navigate to="/admin/elections" /> 
      : <Navigate to="/voter/home" />;
  }

  // Role Protection: Voter trying to access Admin
  if (role !== "ADMIN" && isAdminPath) {
    return <Navigate to="/unauthorized" />;
  }

  // Role Protection: Admin trying to access Voter
  if (role === "ADMIN" && isVoterPath) {
    return <Navigate to="/unauthorized" />;
  }

  return <>{children}</>;
}

export default CheckAuth;