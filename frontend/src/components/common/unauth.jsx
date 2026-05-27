import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { ShieldAlert, Lock, LogIn, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Unauth() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 italic overflow-hidden relative">
      {/* Encryption Background Effect */}
      <div className="absolute inset-0 opacity-5 pointer-events-none select-none overflow-hidden font-mono text-[8px] text-cyan-400 leading-none break-all p-2">
        {Array(20).fill("PROTECTED_ACCESS_RESTRICTED_AUTH_LEVEL_REQUIRED_SECURE_VOTE_ENCRYPTION_V3").join(" ")}
      </div>

      <div className="relative z-10 max-w-xl w-full bg-white border-b-[12px] border-b-red-600 p-8 md:p-16 text-center space-y-10 shadow-2xl animate-in slide-in-from-bottom-12 duration-1000">
        
        <div className="space-y-6">
            <div className="inline-flex items-center gap-3">
                <Lock className="text-red-600" size={24} />
                <Badge className="bg-red-50 text-red-600 border-red-100 rounded-none font-black text-[9px] tracking-[0.2em] uppercase">Access Denied</Badge>
            </div>
            
            <div className="space-y-2">
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-gray-900 uppercase leading-none">
                    Unauthorized <span className="text-red-600">Entry_</span>
                </h1>
                <div className="h-1 w-20 bg-gray-900 mx-auto" />
            </div>

            <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px] md:text-xs leading-relaxed">
                Your current authorization level is insufficient to access this terminal. Identity verification and administrative clearance are required.
            </p>
        </div>

        <div className="space-y-4">
            <Button 
                onClick={() => navigate('/auth/login')} 
                className="w-full h-16 rounded-none bg-gray-900 text-white font-black uppercase text-xs tracking-widest hover:bg-red-600 transition-all shadow-[8px_8px_0px_0px_rgba(220,38,38,1)] active:translate-x-1 active:translate-y-1"
            >
                <LogIn className="mr-2 h-4 w-4" /> Re-Authenticate Identity
            </Button>
            <button 
                onClick={() => navigate(-1)}
                className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-gray-900 flex items-center justify-center gap-1 mx-auto transition-colors"
            >
                Abort Protocol & Go Back <ChevronRight size={14}/>
            </button>
        </div>

        <div className="pt-6 border-t border-gray-100">
            <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.5em]">Warning: Attempting to bypass security may result in account lockout.</p>
        </div>
      </div>
    </div>
  );
}