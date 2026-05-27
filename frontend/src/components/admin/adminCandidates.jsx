import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  searchVoterByEmail, createCandidate, registerCandidateByNames, 
  searchCandidates, clearVoter, clearSearch 
} from '@/store/candidate-slice';
import { 
  Search, X, Mail, Fingerprint, Terminal, 
  Loader2, Landmark, AlertCircle 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from '@/components/ui/card';
import Footer from "@/components/common/footer";
import CommonForm from "../common/form";
import CandidateCard from '../common/candidateCard'; 
import { toast } from "sonner";

export default function AdminCandidates() {
  const dispatch = useDispatch();
  const { list: candidates, foundVoter, isLoading } = useSelector(state => state.candidate);

  const [promoteEmail, setPromoteEmail] = useState("");
  const [hasSearchedVoter, setHasSearchedVoter] = useState(false);
  const [showRegForm, setShowRegForm] = useState(false);
  const [dossierSearch, setDossierSearch] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const [enrollForm, setEnrollForm] = useState({
    candidateName: "", electionName: "", partyName: "", constituencyName: ""
  });

  const isEnrollComplete = Object.values(enrollForm).every(v => v.trim() !== "");
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleVoterSearch = async () => {
    if (!isValidEmail(promoteEmail)) return;
    setHasSearchedVoter(true);
    const res = await dispatch(searchVoterByEmail(promoteEmail));
    if (searchVoterByEmail.rejected.match(res)) toast.error(res.payload);
  };

  const handlePromote = async () => {
    if (!foundVoter?.id || foundVoter?.role === "ADMIN") return;
    const res = await dispatch(createCandidate(foundVoter.id));
    if (createCandidate.fulfilled.match(res)) {
      toast.success("Identity promoted successfully.");
      setPromoteEmail("");
      dispatch(clearVoter());
      setHasSearchedVoter(false);
    }
    else{
      toast.error(res.payload || "Promotion failed. Try again.");
    }
  };

  const handleEnrollment = async (e) => {
    e.preventDefault();
    const loadId = toast.loading("Checking identity resolutions...");
    const result = await dispatch(registerCandidateByNames(enrollForm));
    toast.dismiss(loadId);
    if (registerCandidateByNames.fulfilled.match(result)) {
      toast.success("Ballot Created Successfully.");
      setShowRegForm(false);
      setEnrollForm({ candidateName: "", electionName: "", partyName: "", constituencyName: "" });
    } else {
      toast.error(result.payload, { duration: 5000 });
    }
  };

  useEffect(() => {
    if (dossierSearch.trim().length < 3) {
      dispatch(clearSearch());
      setIsTyping(false);
      return;
    }
    setIsTyping(true);
    const timeout = setTimeout(() => {
      dispatch(searchCandidates(dossierSearch)).finally(() => setIsTyping(false));
    }, 800);
    return () => clearTimeout(timeout);
  }, [dossierSearch, dispatch]);

  return (
    <div className="flex flex-col min-h-screen bg-white text-left italic overflow-x-hidden">
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 space-y-12 animate-in fade-in duration-700">
        
        {/* HEADER */}
        <section className="bg-gray-900 p-8 md:p-12 border-b-8 border-cyan-600 shadow-2xl relative">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <Terminal className="text-cyan-400" size={20} />
                        <span className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em]">Administrative Terminal</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter leading-none text-left">
                        Candidate <span className="text-cyan-500">Hub_</span>
                    </h1>
                </div>
            </div>
        </section>

        {/* 01. PROMOTION */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-10 w-10 bg-gray-900 text-white font-black border-2 border-cyan-600">01</div>
            <h2 className="text-xl md:text-2xl font-black uppercase text-gray-900">Identity Promotion</h2>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 bg-slate-50 p-4 border-2 border-gray-100">
            <Input 
              placeholder="Search voter by email..." 
              className="h-14 rounded-none border-gray-200 bg-white font-bold"
              value={promoteEmail}
              onChange={(e) => { setPromoteEmail(e.target.value); setHasSearchedVoter(false); }}
            />
            <Button onClick={handleVoterSearch} disabled={!isValidEmail(promoteEmail) || isLoading} className="h-14 bg-gray-900 text-white rounded-none font-black uppercase px-10">
              {isLoading ? <Loader2 className="animate-spin" /> : "Verify Identity"}
            </Button>
          </div>

          {hasSearchedVoter && !isLoading && (
            foundVoter ? (
              <div className="bg-cyan-50/50 border-2 border-cyan-600 p-6 flex flex-col sm:flex-row items-center justify-between gap-6 animate-in zoom-in-95">
                <div className="flex items-center gap-4 text-left">
                  <div className="h-14 w-14 bg-white border-2 border-gray-900 overflow-hidden shadow-lg">
                    <img src={foundVoter.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${foundVoter.name}`} alt="" />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-gray-900 uppercase italic leading-none">{foundVoter.name}</p>
                    <p className="text-[10px] font-bold text-cyan-600 uppercase mt-2 tracking-widest">{foundVoter.email}</p>
                    {foundVoter.role === "ADMIN" && <p className="text-[8px] font-black text-red-500 uppercase mt-1">Status: Current Admin (Restricted)</p>}
                  </div>
                </div>
                <Button 
                  onClick={handlePromote} 
                  disabled={foundVoter.role === "ADMIN"}
                  className="bg-cyan-600 text-white rounded-none h-12 px-8 font-black uppercase text-[10px] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50"
                >
                  Confirm Promotion
                </Button>
              </div>
            ) : (
              <div className="py-10 border-2 border-dashed border-red-200 bg-red-50/10 text-center animate-in fade-in">
                <AlertCircle className="mx-auto text-red-400 mb-2" />
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Email Not Linked to Voter</p>
              </div>
            )
          )}
        </section>

        {/* 02. ENROLLMENT */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-10 w-10 bg-gray-900 text-white font-black border-2 border-cyan-600">02</div>
            <h2 className="text-xl md:text-2xl font-black uppercase text-gray-900">Ballot Enrollment</h2>
          </div>

          {!showRegForm ? (
            <div className="bg-gray-900 p-8 md:p-14 text-white flex flex-col md:flex-row items-center justify-between gap-8 border-l-8 border-cyan-600 shadow-xl">
               <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none text-left">Enrollment <span className="text-cyan-400">Portal</span></h3>
               <Button onClick={() => setShowRegForm(true)} className="bg-white text-black h-16 px-10 rounded-none font-black uppercase shadow-[8px_8px_0px_0px_rgba(22,163,174,1)]">Launch Registry</Button>
            </div>
          ) : (
            <Card className="border-4 border-gray-900 rounded-none overflow-hidden bg-white shadow-2xl animate-in zoom-in-95">
               <div className="flex flex-col lg:flex-row w-full">
                  <div className="w-full lg:w-[35%] bg-gray-900 p-10 text-white space-y-10">
                    <button onClick={() => setShowRegForm(false)} className="flex items-center gap-2 text-cyan-400 font-black uppercase text-[10px]"><X size={18}/> Abort</button>
                    <h3 className="text-4xl font-black uppercase italic text-left leading-tight">Identity<br/><span className="text-cyan-500">Extraction</span></h3>
                  </div>
                  <div className="w-full lg:w-[65%] p-10 md:p-20 bg-white">
                    <CommonForm 
                        formControls={[
                            { name: "candidateName", label: "Candidate Name", componentType: "input", type: "text" },
                            { name: "electionName", label: "Election Name", componentType: "input", type: "text" }, 
                            { name: "constituencyName", label: "Constituency", componentType: "input", type: "text" },
                            { name: "partyName", label: "Party Name", componentType: "input", type: "text" }
                        ]}
                        formData={enrollForm} setFormData={setEnrollForm} 
                        buttonText={isLoading ? "Resolving IDs..." : "Enroll on Ballot"}
                        isBtnDisabled={!isEnrollComplete || isLoading}
                        onSubmit={handleEnrollment}
                    />
                  </div>
               </div>
            </Card>
          )}
        </section>

        {/* 03. DOSSIER LOOKUP */}
        <section className="space-y-8 bg-slate-50 p-6 md:p-12 border-2 border-gray-100">
          <div className="flex flex-col md:flex-row items-end justify-between gap-6 border-b border-gray-200 pb-8">
            <h3 className="text-2xl font-black text-gray-900 uppercase italic">03. Dossier Lookup</h3>
            <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search candidates..." 
                className="h-14 pl-12 rounded-none border-gray-900 bg-white italic font-bold"
                value={dossierSearch}
                onChange={(e) => setDossierSearch(e.target.value)}
              />
            </div>
          </div>

          {dossierSearch.trim().length < 3 ? (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-4 border-4 border-dashed border-gray-200 opacity-50">
               <Fingerprint size={48} className="text-slate-200" />
               <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Search Required to Unlock Candidate Dossiers</p>
            </div>
          ) : (isLoading || isTyping) ? (
            <div className="py-24 flex flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-cyan-600" size={48} />
              <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest animate-pulse">Scanning Vault...</p>
            </div>
          ) : candidates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in">
              {candidates.map((candidate) => (
                <CandidateCard key={candidate.candidateId} candidate={candidate} isAdmin={true} />
              ))}
            </div>
          ) : (
            <div className="py-24 text-center border-4 border-dashed border-red-50 bg-red-50/10 text-red-400 font-black text-xs uppercase italic tracking-widest">
              No Record Found
            </div>
          )}
        </section>
      </div>
      <Footer />
    </div>
  );
}