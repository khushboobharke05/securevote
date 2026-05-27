import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchParties, createParty, clearPartyList } from '@/store/party-slice';
import { 
  Plus, Search, X, Flag, FileText, Terminal, 
  Loader2, Landmark, SearchIcon 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import Footer from "@/components/common/footer";
import CommonForm from "../common/form";
import { toast } from "sonner";

export default function AdminParties() {
  const dispatch = useDispatch();
  const { list: parties, isLoading: isApiLoading } = useSelector(state => state.party);

  const [partySearch, setPartySearch] = useState("");
  const [showRegForm, setShowRegForm] = useState(false);
  const [formData, setFormData] = useState({ partyName: "" });
  
  // Local state to track the typing/debounce phase
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!partySearch.trim()) {
      dispatch(clearPartyList());
      setIsTyping(false);
      return;
    }

    // 1. Immediately show spinner when user starts writing
    setIsTyping(true);

    const debounceTimer = setTimeout(async () => {
      // 2. Trigger API call
      await dispatch(searchParties(partySearch));
      // 3. Turn off local spinner once API finishes
      setIsTyping(false);
    }, 600);

    return () => clearTimeout(debounceTimer);
  }, [partySearch, dispatch]);

  const handleCreateParty = async (e) => {
    e.preventDefault();
    const result = await dispatch(createParty(formData));
    if (createParty.fulfilled.match(result)) {
      toast.success("Party successfully registered.");
      setShowRegForm(false);
      setFormData({ partyName: "" });
      dispatch(clearPartyList());
      setPartySearch(""); 
    } else {
      toast.error(result.payload || "Creation failed");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-left italic overflow-x-hidden">
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 space-y-12 animate-in fade-in duration-700">
        
        {/* --- DASHBOARD HEADER --- */}
        <section className="relative overflow-hidden bg-gray-900 p-6 md:p-12 border-b-8 border-cyan-600 shadow-2xl">
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                <div className="space-y-4 w-full">
                    <div className="flex items-center gap-2 md:gap-3">
                        <Terminal className="text-cyan-400 shrink-0" size={18} />
                        <span className="text-[9px] md:text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em]">Organization Registry</span>
                    </div>
                    <h1 className="text-3xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none text-left">
                        Party <span className="text-cyan-500">Vault_</span>
                    </h1>
                </div>
                <div className="flex gap-4 w-full md:w-64">
                    <div className="flex-1 bg-white/5 border border-white/10 p-3 md:p-4 text-center">
                        <p className="text-[7px] md:text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">System Status</p>
                        <p className="text-xl md:text-2xl font-black text-emerald-400">ENCRYPTED</p>
                    </div>
                </div>
            </div>
        </section>

        {/* --- REGISTRATION SECTION --- */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-10 w-10 bg-gray-900 text-white font-black italic border-2 border-cyan-600">01</div>
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-tighter text-gray-900 leading-none">Initialize Entity</h2>
          </div>

          {!showRegForm ? (
            <div className="bg-cyan-50/50 p-6 md:p-14 border-2 border-cyan-100 flex flex-col md:flex-row items-center justify-between gap-8 group">
               <div className="space-y-4 text-left">
                  <Badge className="bg-cyan-600 text-white rounded-none font-black text-[9px] tracking-widest uppercase">Admin Action</Badge>
                  <h3 className="text-2xl md:text-4xl font-black uppercase italic text-gray-900 leading-none">Add Political <span className="text-cyan-600">Org</span></h3>
                  <p className="text-gray-500 text-xs font-medium italic uppercase">Register unique political identities for the election cycle.</p>
               </div>
               <Button onClick={() => setShowRegForm(true)} className="w-full md:w-auto bg-gray-900 text-white h-16 px-10 rounded-none font-black uppercase text-xs tracking-widest shadow-[6px_6px_0px_0px_rgba(22,163,174,1)]">
                 Start Registration
               </Button>
            </div>
          ) : (
            <Card className="border-4 border-gray-900 rounded-none overflow-hidden bg-white shadow-2xl animate-in zoom-in-95 duration-300">
               <div className="flex flex-col lg:flex-row w-full">
                  <div className="w-full lg:w-[35%] bg-gray-900 p-10 text-white flex flex-col justify-between">
                    <div className="space-y-10 text-left">
                        <button onClick={() => setShowRegForm(false)} className="flex items-center gap-2 text-cyan-400 hover:text-white uppercase font-black text-[10px] tracking-widest transition-colors"><X size={16}/> Abort</button>
                        <h3 className="text-4xl font-black uppercase italic text-white leading-tight">Formal<br/><span className="text-cyan-500">Registry</span></h3>
                    </div>
                  </div>
                  <div className="w-full lg:w-[65%] p-10 md:p-20 bg-white">
                    <CommonForm 
                        formControls={[{ name: "partyName", label: "Full Party Name", componentType: "input", type: "text" }]}
                        formData={formData} setFormData={setFormData} 
                        buttonText="Commit to Vault"
                        onSubmit={handleCreateParty}
                    />
                  </div>
               </div>
            </Card>
          )}
        </section>

        {/* --- SEARCH CATALOG --- */}
        <section className="space-y-8 bg-slate-50 p-6 md:p-12 border-2 border-gray-100 min-h-[400px]">
          <div className="flex flex-col md:flex-row items-end justify-between gap-6 border-b border-gray-200 pb-6">
            <div className="space-y-1 text-left">
              <h3 className="text-2xl font-black text-gray-900 uppercase italic leading-none">02. Party Catalog</h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Locked until query initiation.</p>
            </div>
            <div className="relative w-full md:w-96 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Enter party name..." 
                className="h-14 pl-10 rounded-none border-gray-900 bg-white italic font-bold"
                value={partySearch}
                onChange={(e) => setPartySearch(e.target.value)}
              />
            </div>
          </div>

          {/* LOGIC BRANCHING */}
          {partySearch.trim() === "" ? (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-4 border-4 border-dashed border-gray-200">
               <SearchIcon size={40} className="text-gray-200" />
               <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">Search required to unlock catalog</p>
            </div>
          ) : (isTyping || isApiLoading) ? (
            <div className="py-24 flex flex-col items-center justify-center w-full gap-4">
              <Loader2 className="animate-spin text-cyan-600" size={48} />
              <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest animate-pulse">Syncing Registry...</p>
            </div>
          ) : parties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2">
              {parties.map((p) => (
                <div key={p.id} className="bg-white border-2 border-gray-900 p-8 group hover:shadow-[10px_10px_0px_0px_rgba(22,163,174,1)] transition-all">
                    <div className="flex justify-between items-start mb-6 text-left">
                        <div className="h-14 w-14 bg-gray-900 text-white flex items-center justify-center font-black italic shadow-[4px_4px_0px_0px_rgba(22,163,174,1)]">
                            <Landmark size={24} />
                        </div>
                        <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 rounded-none font-black text-[8px] uppercase">Verified</Badge>
                    </div>
                    <p className="font-black text-gray-900 uppercase italic text-xl leading-tight text-left truncate">{p.partyName}</p>
                    <div className="mt-6 pt-6 border-t border-gray-100 text-left">
                       <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Hash ID</p>
                       <p className="text-[10px] font-bold text-cyan-600 font-mono">ORG-{p.id}</p>
                    </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center border-4 border-dashed border-red-100 bg-red-50/10">
               <p className="text-red-400 font-black uppercase text-xs italic tracking-widest">No Records Found</p>
               <p className="text-[9px] text-gray-400 font-bold uppercase mt-1 italic leading-relaxed max-w-[200px] mx-auto">
                 No matching political identities for "{partySearch}"
               </p>
            </div>
          )}
        </section>
      </div>
      <Footer />
    </div>
  );
}