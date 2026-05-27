import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { searchVoterByEmail, clearVoter } from '@/store/candidate-slice';
import { promoteToAdmin, searchAnyUserByEmail } from '@/store/admin-slice';
import { 
  Search, Terminal, Loader2, AlertCircle, Fingerprint, MailCheck 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from '@/components/ui/badge';
import Footer from "@/components/common/footer";
import { toast } from "sonner";

export default function AdminUsers() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Logic States
  const { foundVoter, isLoading: isPromoteSearching } = useSelector(state => state.candidate);
  const { searchedRegistryUser, isLoading: isRegistryLoading, error: registryError } = useSelector(state => state.admin);

  // Input States
  const [promoteQuery, setPromoteQuery] = useState("");
  const [registryQuery, setRegistryQuery] = useState("");
  const [hasSearchedRegistry, setHasSearchedRegistry] = useState(false);

  // Email Validation Helper
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // --- Part 1: Promotion Logic ---
  const handlePromoteSearch = () => {
    if (!isValidEmail(promoteQuery)) return;
    dispatch(searchVoterByEmail(promoteQuery));
  };

  const handleElevation = async (userId) => {
    if (foundVoter?.role === "ADMIN") return;
    const res = await dispatch(promoteToAdmin(userId));
    if (promoteToAdmin.fulfilled.match(res)) {
      toast.success("Identity elevated to ADMIN status.");
      dispatch(clearVoter());
      setPromoteQuery("");
    } else {
      toast.error(res.payload);
    }
  };

  // --- Part 2: Registry Lookup Logic ---
  const handleRegistrySearch = () => {
    if (!isValidEmail(registryQuery)) return;
    setHasSearchedRegistry(true);
    dispatch(searchAnyUserByEmail(registryQuery));
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-left italic overflow-x-hidden">
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 space-y-16 animate-in fade-in duration-700">
        
        {/* --- HEADER --- */}
        <section className="bg-gray-900 p-8 border-b-8 border-cyan-600 text-white shadow-2xl">
            <div className="flex items-center gap-3">
                <Terminal className="text-cyan-400" size={20} />
                <span className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em]">Identity Management Console</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter leading-none mt-4">Registry <span className="text-cyan-500">Master_</span></h1>
        </section>

        {/* --- 01. AUTHORITY ELEVATION --- */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-10 w-10 bg-gray-900 text-white font-black italic border-2 border-cyan-600">01</div>
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter text-gray-900 leading-none">Authority Elevation</h2>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 bg-slate-50 p-4 border-2 border-gray-100">
            <Input 
              name="promote-email-lookup" // Unique Name
              id="promote-email-lookup"   // Unique ID
              autoComplete="one-time-code"
              placeholder="Search Voter Email for Promotion..." 
              className="h-14 rounded-none border-gray-200 bg-white font-bold"
              value={promoteQuery}
              onChange={(e) => setPromoteQuery(e.target.value)}
            />
            {/* STRICT DISABLE UNTIL VALID EMAIL */}
            <Button 
              onClick={handlePromoteSearch} 
              disabled={!isValidEmail(promoteQuery) || isPromoteSearching}
              className="h-14 bg-gray-900 text-white rounded-none font-black uppercase px-10 tracking-widest disabled:opacity-20 disabled:grayscale transition-all"
            >
                {isPromoteSearching ? <Loader2 className="animate-spin" /> : "Verify Identity"}
            </Button>
          </div>

          {foundVoter && (
            <div className="bg-white border-4 border-gray-900 p-6 flex flex-col md:flex-row items-center justify-between gap-6 animate-in zoom-in-95 shadow-[10px_10px_0px_0px_rgba(22,163,174,1)]">
                <div className="flex items-center gap-4 text-left mr-auto">
                    <div className="h-16 w-16 bg-slate-100 border-2 border-gray-900 overflow-hidden shrink-0 shadow-md">
                        <img src={foundVoter.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${foundVoter.name}`} alt="" />
                    </div>
                    <div>
                        <p className="font-black text-gray-900 uppercase italic text-xl leading-none">{foundVoter.name}</p>
                        <p className="text-xs font-bold text-cyan-600 mt-1">{foundVoter.email}</p>
                        <Badge className={`mt-2 rounded-none text-white text-[8px] font-black uppercase ${foundVoter.role === 'ADMIN' ? 'bg-red-500' : 'bg-slate-900'}`}>
                          Role: {foundVoter.role}
                        </Badge>
                    </div>
                </div>
                <Button 
                  disabled={foundVoter.role === "ADMIN"} 
                  onClick={() => handleElevation(foundVoter.id)}
                  className="w-full md:w-auto bg-cyan-600 text-white h-14 rounded-none font-black uppercase text-xs px-10 hover:bg-black transition-all disabled:grayscale disabled:opacity-30"
                >
                    {foundVoter.role === "ADMIN" ? "Elevation Blocked" : "Appoint Admin"}
                </Button>
            </div>
          )}
        </section>

        {/* --- 02. REGISTRY LOOKUP (STRICT BUTTON DISABLE) --- */}
        <section className="space-y-8 bg-slate-50 p-6 md:p-12 border-2 border-gray-100">
          <div className="flex flex-col md:flex-row items-end justify-between gap-6 border-b-2 border-gray-900 pb-6 text-left">
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-gray-900 uppercase italic leading-none">02. Registry Lookup</h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 italic">Institutional search for all citizen profile records.</p>
            </div>
            <div className="flex w-full md:w-auto gap-2">
                <Input 
                  name="registry-email-dossier" // Unique Name
                  id="registry-email-dossier"   // Unique ID
                  autoComplete="one-time-code"
                  placeholder="Registry Identity Email..." 
                  className="h-12 w-full md:w-72 rounded-none border-gray-900 bg-white"
                  value={registryQuery}
                  onChange={(e) => { setRegistryQuery(e.target.value); setHasSearchedRegistry(false); }}
                />
                {/* STRICT DISABLE UNTIL VALID EMAIL */}
                <Button 
                  onClick={handleRegistrySearch} 
                  disabled={!isValidEmail(registryQuery) || isRegistryLoading}
                  className="h-12 w-12 bg-gray-900 text-white rounded-none disabled:opacity-20 disabled:grayscale transition-all flex items-center justify-center"
                >
                    {isRegistryLoading ? <Loader2 className="animate-spin" size={18}/> : <Search size={18}/>}
                </Button>
            </div>
          </div>

          {!hasSearchedRegistry ? (
            <div className="py-24 flex flex-col items-center justify-center text-center opacity-40 border-4 border-dashed border-gray-200">
                <Fingerprint size={48} className="text-slate-300 mb-4" />
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Query required to unlock dossier</p>
            </div>
          ) : isRegistryLoading ? (
            <div className="py-24 flex flex-col items-center justify-center text-center">
                <Loader2 className="animate-spin text-cyan-600 mb-4" size={40} />
                <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest animate-pulse">Scanning Secure Repository...</p>
            </div>
          ) : searchedRegistryUser ? (
            /* DOSSIER CARD RESULT */
            <div className="bg-white border-2 border-gray-900 p-8 flex flex-col md:flex-row items-center gap-8 animate-in slide-in-from-bottom-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="h-24 w-24 bg-gray-900 border-4 border-cyan-500 overflow-hidden shadow-xl shrink-0">
                    <img src={searchedRegistryUser.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${searchedRegistryUser.name}`} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="text-left flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                        <h4 className="text-3xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{searchedRegistryUser.name}</h4>
                        <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[8px] uppercase tracking-[0.2em] px-2">Verified</Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <span>Role: {searchedRegistryUser.role}</span>
                        <span>Identity: {searchedRegistryUser.email}</span>
                    </div>
                </div>
                <Button 
                   onClick={() => navigate(`/admin/users/${searchedRegistryUser.id}`)}
                   className="h-14 bg-gray-900 text-white rounded-none font-black uppercase text-xs px-10 shadow-[4px_4px_0px_0px_rgba(22,163,174,1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                >
                    View Dossier Profile
                </Button>
            </div>
          ) : (
            /* NOT FOUND UI */
            <div className="py-24 border-4 border-dashed border-red-100 bg-red-50/20 text-center animate-in fade-in">
                <AlertCircle className="mx-auto text-red-400 mb-2" />
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest leading-none">Record Not Found</p>
                <p className="text-[9px] text-gray-400 font-bold mt-2 uppercase tracking-widest italic">The system could not identify subject "{registryQuery}"</p>
            </div>
          )}
        </section>
      </div>
      <Footer />
    </div>
  );
}