import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { 
  ShieldCheck, UserPlus, Settings, 
  BarChart3, Users, LogOut, User, Menu, X, Vote, Flag
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "@/store/auth-slice";
import VoteNow from "../common/voteNow"; // Imported VoteNow component

const AdminHeader = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openVote, setOpenVote] = useState(false); // New state for Vote Modal
  
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  console.log(user);
  const dispatch = useDispatch();

  const navLinks = [
    { to: "/admin/elections", label: "Elections", icon: Settings },
    { to: "/admin/candidates", label: "Candidates", icon: UserPlus },
    { to: "/admin/parties", label: "Parties", icon: Flag },
    { to: "/admin/results", label: "Results", icon: BarChart3 },
    { to: "/admin/users", label: "User Management", icon: Users },
  ];

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/auth/login");
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur-md antialiased font-sans">
        <div className="max-w-[1440px] mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* LEFT: LOGO & TEXT */}
          <NavLink to="/admin/elections" className="flex items-center gap-2 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-50">
              <ShieldCheck className="h-5 w-5 text-cyan-600" />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-gray-900 leading-none">
                Secure<span className="text-cyan-600">Vote</span>
              </span>
              <span className="text-[8px] sm:text-[9px] bg-gray-900 text-white px-1.5 py-0.5 rounded uppercase font-black w-fit mt-1 sm:mt-0">
                Admin
              </span>
            </div>
          </NavLink>

          {/* CENTER: NAV LINKS (Desktop Only) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-4">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-semibold transition ${
                    isActive ? "text-cyan-600 bg-cyan-50/50" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT: ACTION & HAMBURGER */}
          <div className="flex items-center gap-2">
            
            {/* Cast Vote (Desktop/Tablet) - INTEGRATED MODAL */}
            <Button
              onClick={() => setOpenVote(true)}
              className="hidden md:flex bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg px-4 h-9 font-bold text-xs shadow-sm"
            >
              <Vote className="h-4 w-4 mr-2" />
              Cast Vote
            </Button>

            {/* Desktop Profile Dropdown */}
            <div className="hidden lg:block relative group">
              <Avatar className="h-9 w-9 cursor-pointer border border-gray-200 ring-1 ring-offset-1 ring-transparent group-hover:ring-cyan-100 transition-all">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback className="bg-cyan-50 text-cyan-700 font-bold text-xs uppercase">
                  {user?.name?.charAt(0) || <User size={16} />}
                </AvatarFallback>
              </Avatar>

              <div className="absolute right-0 mt-0 pt-2 w-48 opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all z-[100]">
                <div className="bg-white border border-gray-200 rounded-xl shadow-xl py-1 overflow-hidden">
                  <button onClick={() => navigate("/admin/profile")} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">
                    <User className="h-4 w-4 text-gray-400" />
                    My Profile
                  </button>
                  <div className="h-[1px] bg-gray-100 my-1" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* HAMBURGER TOGGLE */}
            <button
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU OVERLAY */}
        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white shadow-2xl animate-in slide-in-from-top duration-200">
            <div className="p-4 space-y-1">
              <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl mb-4 text-left">
                 <Avatar className="h-10 w-10 border border-gray-200">
                  <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback className="bg-white text-cyan-600 font-bold">{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-bold text-gray-900">{user?.name || "Admin"}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Administrator</p>
                </div>
              </div>

              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-4 px-4 py-3.5 text-[15px] font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
                >
                  <Icon className="h-5 w-5 text-gray-400" />
                  {label}
                </NavLink>
              ))}
              
              <div className="h-[1px] bg-gray-100 my-2" />
              
              {/* Cast Vote (Mobile Menu) - INTEGRATED MODAL */}
              <button
                onClick={() => { setMenuOpen(false); setOpenVote(true); }}
                className="md:hidden w-full flex items-center gap-4 px-4 py-3.5 text-cyan-600 font-bold text-[15px] hover:bg-cyan-50 rounded-xl transition-colors"
              >
                <Vote className="h-5 w-5" />
                Cast Vote
              </button>

              <button
                onClick={() => { setMenuOpen(false); navigate("/admin/profile"); }}
                className="w-full flex items-center gap-4 px-4 py-3.5 text-gray-700 font-semibold text-[15px] hover:bg-gray-50 rounded-xl transition-colors"
              >
                <User className="h-5 w-5 text-gray-400" />
                My Profile
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-4 py-3.5 text-red-500 font-bold text-[15px] hover:bg-red-50 rounded-xl transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-[1440px] mx-auto px-6 md:px-8 py-6">
        <Outlet />
      </main>

      {/* VOTE MODAL INTEGRATION */}
      {openVote && (
        <VoteNow 
          user={user} 
          onClose={() => setOpenVote(false)} 
        />
      )}
    </>
  );
};

export default AdminHeader;