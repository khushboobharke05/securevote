import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/store/auth-slice";
import {
  Home,
  BarChart3,
  Users,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Vote,
  User,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import VoteNow from "../common/voteNow";

const navLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "results", label: "Results", icon: BarChart3 },
  { to: "candidates", label: "Candidates", icon: Users },
];

export default function UserLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [menuOpen, setMenuOpen] = useState(false);
  const [openVote, setOpenVote] = useState(false);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/auth/login");
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans">

      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-6 md:px-8 h-16 flex items-center justify-between">

          {/* LOGO */}
          <NavLink to="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50">
              <ShieldCheck className="h-6 w-6 text-cyan-600" />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Secure<span className="text-cyan-600">Vote</span>
            </span>
          </NavLink>

          {/* NAV LINKS (md+ SAME AS DESKTOP) */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-2 py-1 rounded-md text-[15px] font-medium transition ${
                    isActive
                      ? "text-cyan-600"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-3 md:gap-5">

            {/* VOTE BUTTON */}
            <div className="hidden md:block">
              <Button
                onClick={() => setOpenVote(true)}
                className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg px-5 h-10 font-semibold shadow-sm"
              >
                <Vote className="h-4 w-4 mr-2" />
                Vote Now
              </Button>
            </div>

            {/* PROFILE */}
            <div className="hidden md:block relative group">
              <Avatar className="h-10 w-10 cursor-pointer border border-gray-200 bg-cyan-50 ring-1 ring-cyan-100 hover:ring-cyan-200 transition-all">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback className="text-cyan-700 font-bold uppercase">
                  {user?.name?.charAt(0) || <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>

              {/* DROPDOWN */}
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all z-[100] py-1">

                <button
                  onClick={() => navigate("/voter/profile")}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <User className="h-4 w-4 text-gray-400" />
                  Profile
                </button>

                <div className="h-[1px] bg-gray-200 my-1" />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

          </div>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white animate-in slide-in-from-top duration-200">
            <div className="flex flex-col p-2">

              {navLinks.map(({ to, label, icon: Icon }) => (
                <div key={to}>
                  <NavLink
                    to={to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-4 px-4 py-4 text-[15px] font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                  >
                    <Icon className="h-5 w-5 text-gray-400" />
                    {label}
                  </NavLink>
                  <div className="h-[1px] w-full bg-gray-100" />
                </div>
              ))}

              <button
                onClick={() => {
                  setMenuOpen(false);
                  setOpenVote(true);
                }}
                className="flex items-center gap-4 px-4 py-4 text-cyan-600 font-semibold text-[15px] hover:bg-cyan-50 rounded-lg"
              >
                <Vote className="h-5 w-5" />
                Vote Now
              </button>

              <div className="h-[1px] w-full bg-gray-100" />

              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/voter/profile");
                }}
                className="flex items-center gap-4 px-4 py-4 text-gray-700 font-medium text-[15px] hover:bg-gray-50 rounded-lg"
              >
                <Avatar className="h-8 w-8 border border-gray-200">
                  <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback className="bg-gray-100 text-gray-600 text-xs font-bold uppercase">
                    {user?.name?.charAt(0) || <User className="h-3 w-3" />}
                  </AvatarFallback>
                </Avatar>
                Profile
              </button>

              <div className="h-[1px] w-full bg-gray-100" />

              <button
                onClick={handleLogout}
                className="flex items-center gap-4 px-4 py-4 text-red-500 font-medium text-[15px] hover:bg-red-50 rounded-lg"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN */}
      <main className="max-w-[1440px] mx-auto px-6 md:px-8 py-6">
        <Outlet />
      </main>

      {/* VOTE MODAL */}
      {openVote && (
        <VoteNow 
          user={user} 
          onClose={() => setOpenVote(false)} 
        />
      )}
    </div>
  );
}