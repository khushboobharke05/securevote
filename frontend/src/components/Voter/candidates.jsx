import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchCandidates, clearSearch } from '@/store/candidate-slice';
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Globe, ShieldAlert, Loader2, Fingerprint } from "lucide-react";
import CandidateCard from '../common/candidateCard';
import Footer from "@/components/common/footer";

export default function CandidateHub() {
    const dispatch = useDispatch();
    const { list: candidates, isLoading } = useSelector(state => state.candidate);
    
    const [searchTerm, setSearchTerm] = useState("");
    const [isTyping, setIsTyping] = useState(false);

    // API-based Search with Debounce (Logic copied from Admin Hub)
    useEffect(() => {
        if (searchTerm.trim().length < 3) {
            dispatch(clearSearch());
            setIsTyping(false);
            return;
        }

        setIsTyping(true);
        const timeout = setTimeout(() => {
            dispatch(searchCandidates(searchTerm)).finally(() => setIsTyping(false));
        }, 800);

        return () => clearTimeout(timeout);
    }, [searchTerm, dispatch]);

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-cyan-50/50 via-white to-white text-left italic">
            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 space-y-12 animate-in fade-in duration-700">

                {/* HEADER SECTION */}
                <section className="bg-gradient-to-br from-cyan-600 to-[#159BB8] rounded-[2rem] md:rounded-[3.5rem] p-8 md:p-14 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-[100px] -mr-40 -mt-40" />
                    <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8 text-center lg:text-left">
                        <div className="space-y-4">
                            <Badge className="bg-white/20 text-white border-none font-bold uppercase tracking-[0.2em] text-[10px] backdrop-blur-md px-4 py-1">
                                SECUREVOTE DIRECTORY
                            </Badge>
                            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-[0.9]">
                                National <br className="hidden md:block" /> <span className="text-cyan-100/60 text-5xl">Candidate Hub_</span>
                            </h1>
                            <p className="text-cyan-50 text-sm font-medium max-w-md opacity-90 flex items-center justify-center lg:justify-start gap-2">
                                <Globe size={16} /> Exploring verified election dossier records
                            </p>
                        </div>

                        <div className="relative w-full lg:w-[450px] group">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white group-focus-within:text-cyan-200 transition-colors z-20" />
                            <Input
                                placeholder="Search candidate by name..."
                                className="h-16 pl-14 bg-black/20 border-white/20 text-white placeholder:text-white/60 rounded-3xl backdrop-blur-md focus-visible:ring-white text-lg shadow-2xl transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                {/* RESULTS LOGIC */}
                <section className="space-y-8">
                    {searchTerm.trim().length < 3 ? (
                        <div className="py-24 flex flex-col items-center justify-center text-center space-y-4 border-4 border-dashed border-slate-100 rounded-[3rem] opacity-50">
                            <Fingerprint size={48} className="text-slate-200" />
                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Initialize 3+ character search to unlock dossiers</p>
                        </div>
                    ) : (isLoading || isTyping) ? (
                        <div className="py-24 flex flex-col items-center justify-center gap-4">
                            <Loader2 className="animate-spin text-cyan-600" size={48} />
                            <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest animate-pulse">Consulting National Registry...</p>
                        </div>
                    ) : candidates.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                            {candidates.map((candidate) => (
                                <CandidateCard 
                                    key={candidate.candidateId} 
                                    candidate={candidate} 
                                    isAdmin={false} // CRITICAL: Voters cannot withdraw
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4 animate-in zoom-in-95 duration-500 bg-slate-50/50 rounded-[3rem]">
                            <div className="h-20 w-20 bg-white rounded-[2rem] flex items-center justify-center text-slate-300 shadow-sm">
                                <ShieldAlert size={40} />
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-2xl font-black text-slate-900 uppercase">Identity Missing</h2>
                                <p className="text-slate-500 font-medium text-sm">
                                    "<span className="text-cyan-600 font-bold">{searchTerm}</span>" is not currently recorded in our candidate registry.
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            </div>
            <Footer />
        </div>
    );
}