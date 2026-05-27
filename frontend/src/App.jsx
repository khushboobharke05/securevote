import { Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "@/components/auth/layout";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import './App.css'
import './index.css'
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { checkAuth } from "@/store/auth-slice";
import { isTokenExpired } from "@/utils/authUtils";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import CheckAuth from "@/components/common/check-auth";
import VoterDashboard from "@/pages/voter/voterDashboard";
import Home from "@/components/Voter/home";
import UserLayout from "./components/Voter/voterHeader";
import Results from "./components/common/results";
import UserProfile from "./components/common/profile";
import CandidatePage from "./components/Voter/candidates";
import ElectionAnalytics from "@/components/common/electionAnalytics";
import AdminHeader from "./components/admin/adminHeader";
import AdminElections from "./components/admin/elections";
import AdminCandidates from "./components/admin/adminCandidates";
import AdminParties from "./components/admin/adminParty";
import AdminResults from "./components/admin/adminResults";
import AdminUsers from "./components/admin/adminUser";
import NotFound from "./components/common/notFound";
import Unauth from "./components/common/unauth";
import ResetPasswordPage from "./pages/auth/resetPasswordPage";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthLoading = useSelector((state) => state.auth.isLoading);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      const raw = token.replace("Bearer ", "");

      if (isTokenExpired(raw)) {
        localStorage.removeItem("token"); // 🔥 instant logout
        toast.error("Session expired. Please login again");

        setTimeout(() => {
          navigate("/auth/login");
        }, 1000);
      } else {
        dispatch(checkAuth());
      }
    }
  }, []);
  if (isAuthLoading)
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <Loader2 className="w-14 h-14 animate-spin" />
      </div>
    );
  return (
    <div className="min-h-screen bg-white">
      <Routes>
        {/* ROOT */}
        <Route
          path="/"
          element={
            <CheckAuth>
              <div />
            </CheckAuth>
          }
        />

        {/* AUTH */}
        <Route
          path="/auth"
          element={
            <CheckAuth>
              <AuthLayout />
            </CheckAuth>
          }
        >
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
        <Route path="reset-password/:token" element={<ResetPasswordPage />} />

        {/* ADMIN */}
        {/*<Route
        path="/admin"
        element={
          <CheckAuth>
            <AdminLayout />
          </CheckAuth>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
      </Route>*/}

        {/* VOTER */}
        <Route path="/voter" element={
          <CheckAuth>
            <UserLayout />
          </CheckAuth>
          }
        >
          <Route index element={<Navigate to="/voter/home" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="results" element={<Results />} />
          <Route path="results/:id" element={<ElectionAnalytics />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="candidates" element={<CandidatePage />} />
        </Route>

        <Route path="/admin" element={
          <CheckAuth>
            <AdminHeader />
          </CheckAuth>
          }
        >
          <Route index element={<Navigate to="/admin/elections" replace />} />
          <Route path="elections" element={<AdminElections />} />
          <Route path="candidates" element={<AdminCandidates />} />
          <Route path="parties" element={<AdminParties />} />
          <Route path="results" element={<AdminResults />} />
          <Route path="results/:id" element={<ElectionAnalytics />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="users/:id" element={<UserProfile />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        {/* UNAUTHORIZED */}
        <Route path="/unauthorized" element={<Unauth />} />

        {/* NOT FOUND */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App
