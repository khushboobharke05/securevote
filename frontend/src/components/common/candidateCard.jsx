import React from 'react';
import { useDispatch } from 'react-redux';
import { removeCandidateRegistration } from '@/store/candidate-slice';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ShieldCheck, Flag, ChevronRight, History, Trash2, Timer, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function CandidateCard({ candidate, isAdmin=false }) {
  const dispatch = useDispatch();
  const user = candidate?.userId;
  const rawHistory = candidate?.elections || [];
  const history = [...rawHistory].reverse();
  
  // Use the first election in history for the card face details
  const latest = history[0] || {};
  
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const formattedDob = user?.dob 
    ? formatDate(user.dob)
    : "Verified Identity";

  // Logic for the Status UI inside the Dialog
  const getStatusUI = (item) => {
    const now = new Date();
    const start = new Date(item.startDate);
    const end = new Date(item.endDate);

    if (isAdmin && now < start) {
      return (
        <Button 
          variant="ghost" 
          onClick={(e) => {
            e.stopPropagation();
            dispatch(removeCandidateRegistration(item.id));
            toast.success("Candidate withdrawn immediately.");
          }}
          className="h-8 px-3 text-[9px] font-black uppercase text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-2"
        >
          <Trash2 size={12} /> Withdraw
        </Button>
      );
    } 
    if (now < start) {
        return <Badge className="bg-blue-50 text-blue-600 border-none font-black text-[9px] uppercase">Registered</Badge>;
    }if (now >= start && now <= end) {
      return (
        <Badge className="bg-amber-50 text-amber-600 border-none font-black text-[9px] uppercase flex items-center gap-1">
          <Timer size={10} /> Ongoing
        </Badge>
      );
    }

    return (
      <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[9px] uppercase px-3">
        Concluded
      </Badge>
    );
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="group cursor-pointer border-none shadow-xl shadow-cyan-900/5 rounded-[2.5rem] bg-white border border-white hover:-translate-y-1 transition-all duration-300">
          <CardHeader className="p-6 pb-4 flex flex-row items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-slate-100 overflow-hidden border-2 border-white shadow-md relative shrink-0">
              <img 
                src={user?.profileImageUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'C'}`} 
                alt="" 
                className="h-full w-full object-cover" 
              />
              <div className="absolute bottom-0 right-0 bg-emerald-500 p-1 text-white rounded-tl-lg shadow-sm">
                <ShieldCheck size={10} />
              </div>
            </div>
            <div className="min-w-0 flex-1 text-left">
              <h3 className="font-black text-slate-900 uppercase italic text-lg tracking-tight leading-none truncate">
                {user?.name || "Unknown"}
              </h3>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">
                {user?.gender || "N/A"} • {latest?.constituencyName || "Global"}
              </p>
            </div>
          </CardHeader>

          <CardContent className="p-6 pt-0 space-y-5">
            {/* RESTORED ORIGINAL DESIGN GRID */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 text-center">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Current Party</p>
                <p className="font-black text-slate-800 text-[10px] truncate uppercase">
                    {latest?.partyName || "Independent"}
                </p>
              </div>
              <div className="bg-cyan-50/50 p-3 rounded-2xl border border-cyan-100 text-center group-hover:bg-cyan-600 group-hover:text-white transition-all">
                <p className="text-[8px] font-black text-cyan-700 group-hover:text-cyan-50 uppercase tracking-tighter">Election</p>
                <p className="font-black text-[10px] group-hover:text-white uppercase truncate">
                    {latest?.electionName || "Active"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-cyan-600 group-hover:translate-x-1 transition-all">
               <span className="text-[10px] font-black uppercase tracking-[0.2em]">View Full Dossier</span>
               <ChevronRight size={16} />
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>

      <DialogContent className="max-w-[95vw] md:max-w-2xl rounded-[2.5rem] border-none bg-white p-0 overflow-hidden shadow-2xl">
        {/* Dialog Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-[#159BB8] p-8 md:p-10 text-white relative">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 text-left">
            <div className="h-24 w-24 md:h-28 md:w-28 rounded-3xl border-4 border-white/20 overflow-hidden shadow-2xl shrink-0">
               <img src={user?.profileImageUrl} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-black uppercase italic tracking-tighter leading-none">
                {user?.name}
              </h2>
              <div className="flex flex-wrap items-center gap-3 opacity-90">
                <Badge className="bg-white/20 text-white border-none text-[9px] uppercase font-bold tracking-widest">
                  {latest?.constituencyName} Registry
                </Badge>
                <p className="text-[10px] font-bold uppercase tracking-widest">{user?.gender} • {formattedDob}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Lifecycle Management Section */}
        <div className="p-6 md:p-10 bg-slate-50/50">
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
              <History size={16} className="text-cyan-600" /> Election Lifecycle Management
            </h4>
            
            <div className="grid gap-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {history.map((item, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row items-center justify-between p-5 bg-white rounded-[1.5rem] border border-slate-100 shadow-sm gap-4 text-left">
                  <div className="space-y-1.5 w-full">
                    <div className="flex items-center gap-2">
                       <Flag size={14} className="text-cyan-500" />
                       <p className="text-sm font-black text-slate-900 uppercase italic">
                         {item.electionName}
                       </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                       <Calendar size={12} className="text-slate-300" />
                       <span>{formatDate(item.startDate)}</span>
                       <span className="text-slate-200">→</span>
                       <span>{formatDate(item.endDate)}</span>
                    </div>
                    <div className="flex gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Affiliation: {item.partyName}</span>
                        <div className="w-1 h-1 rounded-full bg-slate-200 mt-1" />
                        <span>Area: {item.constituencyName}</span>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0">
                    {getStatusUI(item)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}