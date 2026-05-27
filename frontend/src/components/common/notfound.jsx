import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { SearchX, Home, ArrowLeft, Fingerprint } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 italic overflow-hidden relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-100/30 blur-[120px] -mr-48 -mt-48 rounded-full" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-100 blur-[100px] -ml-32 -mb-32 rounded-full" />
      
      <div className="relative z-10 max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="relative inline-block">
            <div className="h-32 w-32 md:h-48 md:w-48 bg-gray-900 flex items-center justify-center mx-auto shadow-[12px_12px_0px_0px_rgba(22,163,174,1)]">
                <SearchX size={64} className="text-white md:scale-125" />
            </div>
            <div className="absolute -top-4 -right-4 bg-red-600 text-white px-3 py-1 font-black text-[10px] uppercase tracking-widest">
                Error 404
            </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-gray-900 uppercase leading-none">
            Registry <span className="text-cyan-600">Missing_</span>
          </h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] md:text-xs max-w-md mx-auto leading-relaxed">
            The requested resource path does not exist within the SecureVote central directory. The record may have been moved or redacted.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
          <Button 
            onClick={() => navigate(-1)} 
            variant="outline" 
            className="w-full sm:w-auto h-14 px-10 rounded-none border-2 border-gray-900 font-black uppercase text-xs tracking-widest hover:bg-slate-50 transition-all"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Previous Protocol
          </Button>
          <Button 
            onClick={() => navigate('/')} 
            className="w-full sm:w-auto h-14 px-10 rounded-none bg-gray-900 text-white font-black uppercase text-xs tracking-widest hover:bg-cyan-600 shadow-[6px_6px_0px_0px_rgba(22,163,174,1)] active:translate-x-1 active:translate-y-1 transition-all"
          >
            <Home className="mr-2 h-4 w-4" /> Return Home
          </Button>
        </div>

        <div className="pt-12 flex items-center justify-center gap-4 text-gray-300">
            <Fingerprint size={20} />
            <span className="text-[8px] font-black uppercase tracking-[0.4em]">SecureVote Global Registry Index</span>
        </div>
      </div>
    </div>
  );
}