import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserProfile as fetchVoterApi, clearUserDetails as clearVoter } from '@/store/user-slice';
import { fetchUserProfile as fetchAdminApi, clearUserDetails as clearAdmin } from '@/store/admin-slice';
import { 
  Card, CardContent, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, Phone, MapPin, Fingerprint, 
  ShieldCheck, Home, CheckCircle2, Loader2, AlertCircle 
} from "lucide-react";
import Footer from './footer';

export default function UserProfile() {
  const { id } = useParams();
  const dispatch = useDispatch();
  
  // Get logged in user details to check Role
  const { user: authUser, isLoading: authLoading } = useSelector((state) => state.auth);
  console.log("FULL authUser object:", authUser);
  console.log("authUser keys:", Object.keys(authUser || {}));
  console.log("authUser.id:", authUser?.id);
  console.log("authUser.userId:", authUser?.userId);
  
  // Select states from both slices
  const voterState = useSelector((state) => state.user);
  const adminState = useSelector((state) => state.admin);
  console.log("Voter: ", voterState);
  console.log("Admin: ", adminState);

  // Logic: If current logged-in user is ADMIN, use adminState. Otherwise use voterState.
  const isCurrentlyAdmin = authUser?.role?.toUpperCase() === "ADMIN";
  console.log("Is Current User Admin?", isCurrentlyAdmin);
  
  const activeState = isCurrentlyAdmin ? adminState : voterState;
  const { user, isLoading, error } = activeState;

  useEffect(() => {
    // Determine the ID to fetch: URL param or self
    if(!authLoading && authUser) {
      const targetId = id || authUser?.id;
      console.log(targetId);

      if (targetId) {
        if (isCurrentlyAdmin) {
          // 🛡️ ADMIN MODE: Always calls /admin/:id (for self or others)
          dispatch(fetchAdminApi(targetId));
        } else {
          // 🗳️ VOTER MODE: Calls /users/:id (for self)
          dispatch(fetchVoterApi(targetId));
        }
      }
    }

      return () => {
        dispatch(clearVoter());
        dispatch(clearAdmin());
      };
    }, [dispatch, id, authUser?.id, isCurrentlyAdmin, authLoading]);
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <Loader2 className="h-12 w-12 text-cyan-600 animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-600">Syncing with Central Registry...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
        <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-black uppercase text-gray-900 tracking-tighter">Record Not Accessible</h2>
        <p className="text-gray-400 text-[10px] font-black uppercase mt-2 tracking-widest leading-relaxed max-w-xs">
          {error || "The requested user dossier could not be retrieved from the secure vault."}
        </p>
      </div>
    );
  }

  const formattedDob = new Date(user.dob).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-cyan-50/50 via-white to-white">
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-6 lg:space-y-8 animate-in fade-in duration-700">
        
        {/* 1. HEADER SECTION */}
        <section className="bg-slate-900 rounded-[1.5rem] md:rounded-[2.5rem] px-6 py-6 md:p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/15 blur-[80px] -mr-32 -mt-32" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
            <div className="relative shrink-0">
              <div className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 rounded-2xl md:rounded-[2rem] border-2 border-white/10 overflow-hidden bg-white/5 backdrop-blur-sm shadow-2xl">
                <img src={user.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`} alt="Avatar" className="h-full w-full object-cover" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 md:p-1.5 rounded-lg shadow-lg border-[3px] md:border-[5px] border-slate-900">
                <CheckCircle2 size={14} className="md:w-4 md:h-4" />
              </div>
            </div>

            <div className="text-center md:text-left space-y-2 overflow-hidden w-full">
              <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter uppercase truncate">
                  {user.name}
                </h1>
                <Badge className="bg-cyan-500 text-slate-900 border-none font-black px-3 py-0.5 rounded-full text-[9px] md:text-[10px] tracking-widest uppercase shadow-lg shadow-cyan-500/20">
                  {user.role}
                </Badge>
              </div>
              <p className="text-slate-400 font-bold flex items-center justify-center md:justify-start gap-2 tracking-tight text-xs md:text-sm">
                <Mail size={14} className="text-cyan-400 shrink-0" /> 
                <span className="truncate">{user.email}</span>
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          
          {/* 2. IDENTITY CARD */}
          <Card className="border-none shadow-xl shadow-cyan-900/5 rounded-[2rem] bg-white/80 backdrop-blur-md border border-white">
            <CardHeader className="pb-3 md:pb-4 text-left">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                <Fingerprint size={18} className="text-cyan-600" /> Identity Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 gap-3 md:gap-4">
                <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 text-center hover:bg-cyan-50/30 transition-all">
                  <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase mb-1">Aadhar Number</p>
                  <p className="font-mono text-base sm:text-lg md:text-xl font-black text-slate-800 tracking-widest break-all px-2">
                    {user.aadharNo ? user.aadharNo.replace(/.(?=.{4})/g, '*') : "---"}
                  </p>
                </div>
                <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 text-center hover:bg-cyan-50/30 transition-all">
                  <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase mb-1">PAN Number</p>
                  <p className="font-mono text-base sm:text-lg md:text-xl font-black text-slate-800 tracking-tight uppercase">
                    {user.panNo || "---"}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 md:gap-4 px-1 pt-1 text-center">
                <div className="p-3 bg-slate-50/50 rounded-xl md:rounded-2xl border border-slate-100">
                  <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase mb-1 tracking-tighter">D.O.B</p>
                  <p className="font-bold text-slate-800 text-[10px] md:text-xs tracking-tighter md:tracking-tight">{formattedDob}</p>
                </div>
                <div className="p-3 bg-slate-50/50 rounded-xl md:rounded-2xl border border-slate-100">
                  <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase mb-1">Gender</p>
                  <p className="font-bold text-slate-800 text-[10px] md:text-xs uppercase">{user.gender}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. VOTING JURISDICTION CARD */}
          <Card className="border-none shadow-xl shadow-cyan-900/5 rounded-[2rem] bg-white/80 backdrop-blur-md border border-white">
            <CardHeader className="pb-3 md:pb-4 text-left">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
                <ShieldCheck size={18} className="text-cyan-600" /> Voting Jurisdiction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              
              {/* Contact Row */}
              <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-center gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
                <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
                  <Phone size={18} className="md:w-5 md:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Verified Contact</p>
                  <p className="font-bold text-slate-800 text-base md:text-xl tracking-tighter truncate">
                    +91 {user.phone?.replace('+91', '').trim()}
                  </p>
                </div>
              </div>

              {/* Address Row */}
              <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-start gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
                <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
                  <MapPin size={18} className="md:w-5 md:h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 text-left">Registered Residence</p>
                  <p className="font-bold text-slate-800 text-xs md:text-sm leading-relaxed break-words sm:whitespace-normal text-left">
                    #{user.houseNo}, {user.street}, {user.city}, {user.state} - {user.postalCode}
                  </p>
                </div>
              </div>

              {/* Constituency Row */}
              <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-start gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
                <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
                  <Home size={18} className="md:w-5 md:h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 text-left">Active Area</p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="text-base md:text-xl font-black tracking-tighter uppercase text-slate-800 text-left">
                      {user.constituency?.name || "N/A"}
                    </h2>
                    <Badge variant="outline" className="border-cyan-200 text-cyan-700 font-bold uppercase text-[8px] md:text-[9px] bg-white px-2 py-0.5 w-fit">
                      {user.constituency?.parent?.name || "N/A"}
                    </Badge>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}

// import React, { useEffect } from 'react';
// import { useParams } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { fetchUserProfile as fetchVoterApi, clearUserDetails as clearVoter } from '@/store/user-slice';
// import { fetchUserProfile as fetchAdminApi, clearUserDetails as clearAdmin } from '@/store/admin-slice';
// import { 
//   Card, CardContent, CardHeader, CardTitle 
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { 
//   Mail, Phone, MapPin, Fingerprint, 
//   ShieldCheck, Home, CheckCircle2, Loader2, AlertCircle 
// } from "lucide-react";
// import Footer from './footer';

// export default function UserProfile() {
//   const { id } = useParams();
//   const dispatch = useDispatch();
  
//   // 1. Get Authentication State (Basic fields: id, role, email)
//   const { user: authUser, isLoading: authLoading } = useSelector((state) => state.auth);
  
//   // 2. Access both potential profile slices
//   const voterState = useSelector((state) => state.user);
//   const adminState = useSelector((state) => state.admin);

//   // 3. Logic: Determine which source to use based on Role
//   const role = authUser?.role?.toUpperCase();
//   const isCurrentlyAdmin = role === "ADMIN";
//   const activeState = isCurrentlyAdmin ? adminState : voterState;
  
//   const { user: profileData, isLoading: profileLoading, error } = activeState;

//   // Determination of the ID to fetch
//   const targetId = id || authUser?.id;

//   useEffect(() => {
//     // We only trigger the fetch if we have a targetId and 
//     // we aren't currently waiting for the basic auth check to finish
//     if (targetId && !authLoading) {
//       if (isCurrentlyAdmin) {
//         dispatch(fetchAdminApi(targetId));
//       } else {
//         dispatch(fetchVoterApi(targetId));
//       }
//     }

//     // Cleanup ensures no stale data remains when switching views
//     return () => {
//       dispatch(clearVoter());
//       dispatch(clearAdmin());
//     };
//   }, [dispatch, targetId, isCurrentlyAdmin, authLoading]);

//   // 4. Loading State: Wait for Auth OR Profile data
//   if (authLoading || profileLoading || (targetId && !profileData && !error)) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center bg-white">
//         <Loader2 className="h-12 w-12 text-cyan-600 animate-spin mb-4" />
//         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-600">Syncing with Central Registry...</p>
//       </div>
//     );
//   }

//   // 5. Error State: Show if API failed or record is missing
//   if (error || !profileData) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
//         <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
//         <h2 className="text-2xl font-black uppercase text-gray-900 tracking-tighter">Record Not Accessible</h2>
//         <p className="text-gray-400 text-[10px] font-black uppercase mt-2 tracking-widest leading-relaxed max-w-xs">
//           {error || "The requested user dossier could not be retrieved from the secure vault."}
//         </p>
//       </div>
//     );
//   }

//   // Formatting helpers
//   const formattedDob = profileData.dob ? new Date(profileData.dob).toLocaleDateString('en-IN', {
//     day: 'numeric', month: 'long', year: 'numeric'
//   }) : "---";

//   return (
//     <div className="min-h-screen flex flex-col bg-gradient-to-b from-cyan-50/50 via-white to-white">
//       <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-6 lg:space-y-8 animate-in fade-in duration-700">
        
//         {/* --- 1. HEADER SECTION --- */}
//         <section className="bg-slate-900 rounded-[1.5rem] md:rounded-[2.5rem] px-6 py-6 md:p-10 text-white shadow-2xl relative overflow-hidden">
//           <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/15 blur-[80px] -mr-32 -mt-32" />
          
//           <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
//             <div className="relative shrink-0">
//               <div className="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 rounded-2xl md:rounded-[2rem] border-2 border-white/10 overflow-hidden bg-white/5 backdrop-blur-sm shadow-2xl">
//                 <img src={profileData.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${profileData.name}`} alt="Avatar" className="h-full w-full object-cover" />
//               </div>
//               <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 md:p-1.5 rounded-lg shadow-lg border-[3px] md:border-[5px] border-slate-900">
//                 <CheckCircle2 size={14} className="md:w-4 md:h-4" />
//               </div>
//             </div>

//             <div className="text-center md:text-left space-y-2 overflow-hidden w-full">
//               <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
//                 <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter uppercase truncate">
//                   {profileData.name}
//                 </h1>
//                 <Badge className="bg-cyan-500 text-slate-900 border-none font-black px-3 py-0.5 rounded-full text-[9px] md:text-[10px] tracking-widest uppercase shadow-lg shadow-cyan-500/20">
//                   {profileData.role}
//                 </Badge>
//               </div>
//               <p className="text-slate-400 font-bold flex items-center justify-center md:justify-start gap-2 tracking-tight text-xs md:text-sm">
//                 <Mail size={14} className="text-cyan-400 shrink-0" /> 
//                 <span className="truncate">{profileData.email}</span>
//               </p>
//             </div>
//           </div>
//         </section>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          
//           {/* --- 2. IDENTITY CARD --- */}
//           <Card className="border-none shadow-xl shadow-cyan-900/5 rounded-[2rem] bg-white/80 backdrop-blur-md border border-white">
//             <CardHeader className="pb-3 md:pb-4 text-left">
//               <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
//                 <Fingerprint size={18} className="text-cyan-600" /> Identity Verification
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4 md:space-y-6">
//               <div className="grid grid-cols-1 gap-3 md:gap-4">
//                 <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 text-center hover:bg-cyan-50/30 transition-all">
//                   <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase mb-1">Aadhar Number</p>
//                   <p className="font-mono text-base sm:text-lg md:text-xl font-black text-slate-800 tracking-widest break-all px-2">
//                     {/* Placeholder for protected ID format */}
//                     {profileData.aadharNo ? profileData.aadharNo.replace(/.(?=.{4})/g, '*') : "---"}
//                   </p>
//                 </div>
//                 <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 text-center hover:bg-cyan-50/30 transition-all">
//                   <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase mb-1">PAN Number</p>
//                   <p className="font-mono text-base sm:text-lg md:text-xl font-black text-slate-800 tracking-tight uppercase">
//                     {profileData.panNo || "---"}
//                   </p>
//                 </div>
//               </div>
              
//               <div className="grid grid-cols-2 gap-3 md:gap-4 px-1 pt-1 text-center">
//                 <div className="p-3 bg-slate-50/50 rounded-xl md:rounded-2xl border border-slate-100">
//                   <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase mb-1 tracking-tighter">D.O.B</p>
//                   <p className="font-bold text-slate-800 text-[10px] md:text-xs tracking-tighter md:tracking-tight">{formattedDob}</p>
//                 </div>
//                 <div className="p-3 bg-slate-50/50 rounded-xl md:rounded-2xl border border-slate-100">
//                   <p className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase mb-1">Gender</p>
//                   <p className="font-bold text-slate-800 text-[10px] md:text-xs uppercase">{profileData.gender}</p>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* --- 3. VOTING JURISDICTION CARD --- */}
//           <Card className="border-none shadow-xl shadow-cyan-900/5 rounded-[2rem] bg-white/80 backdrop-blur-md border border-white">
//             <CardHeader className="pb-3 md:pb-4 text-left">
//               <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2">
//                 <ShieldCheck size={18} className="text-cyan-600" /> Voting Jurisdiction
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4 md:space-y-6">
              
//               {/* Contact Row */}
//               <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-center gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
//                 <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
//                   <Phone size={18} className="md:w-5 md:h-5" />
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Verified Contact</p>
//                   <p className="font-bold text-slate-800 text-base md:text-xl tracking-tighter truncate">
//                     +91 {profileData.phone?.replace('+91', '').trim() || "---"}
//                   </p>
//                 </div>
//               </div>

//               {/* Address Row */}
//               <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-start gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
//                 <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
//                   <MapPin size={18} className="md:w-5 md:h-5" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 text-left">Registered Residence</p>
//                   <p className="font-bold text-slate-800 text-xs md:text-sm leading-relaxed break-words sm:whitespace-normal text-left">
//                     #{profileData.houseNo}, {profileData.street}, {profileData.city}, {profileData.state} - {profileData.postalCode}
//                   </p>
//                 </div>
//               </div>

//               {/* Constituency Row */}
//               <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex items-start gap-4 md:gap-5 group hover:bg-cyan-50/30 transition-all text-left">
//                 <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-cyan-600 shrink-0 group-hover:bg-cyan-600 group-hover:text-white transition-all">
//                   <Home size={18} className="md:w-5 md:h-5" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 text-left">Active Area</p>
//                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
//                     <h2 className="text-base md:text-xl font-black tracking-tighter uppercase text-slate-800 text-left">
//                       {profileData.constituency?.name || "N/A"}
//                     </h2>
//                     <Badge variant="outline" className="border-cyan-200 text-cyan-700 font-bold uppercase text-[8px] md:text-[9px] bg-white px-2 py-0.5 w-fit">
//                       {profileData.constituency?.parent?.name || "N/A"}
//                     </Badge>
//                   </div>
//                 </div>
//               </div>

//             </CardContent>
//           </Card>
//         </div>
//       </div>
//       <Footer />
//     </div>
//   );
// }