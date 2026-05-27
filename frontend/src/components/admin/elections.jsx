import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createElection, updateElection } from "@/store/admin-slice";
import { fetchActiveElection } from "@/store/election-slice";
import {
  Plus, Calendar, Clock, Trash2, Edit3, ShieldCheck, 
  Archive, X, CheckCircle, Activity, Fingerprint, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import CommonForm from "../common/form";
import { toast } from "sonner";
import Footer from "../common/footer";

const electionFormControls = [
  { name: "name", label: "Election Name", componentType: "input", type: "text" },
  { name: "startDateTime", label: "Start Date & Time", componentType: "input", type: "datetime-local" },
  { name: "endDateTime", label: "End Date & Time", componentType: "input", type: "datetime-local" },
];

const INITIAL_STATE = { name: "", startDateTime: "", endDateTime: "" };

export default function AdminElections() {
  const dispatch = useDispatch();
  
  const { currentElection: createdElection, isLoading: adminLoading } = useSelector((state) => state.admin);
  const { currentElection: fetchedElection, isLoading: electionLoading } = useSelector((state) => state.election);   
  
  const isLoading = adminLoading || electionLoading;
  const [election, setElection] = useState(null); 
  const [status, setStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(INITIAL_STATE);

  const isFormInvalid = !formData.name || !formData.startDateTime || !formData.endDateTime;

  useEffect(() => {
    dispatch(fetchActiveElection());
  }, [dispatch]);

  useEffect(() => {
    const activeSource = fetchedElection || createdElection;
    if (activeSource) {
      const now = new Date();
      const end = new Date(activeSource.endDate || activeSource.endDateTime);
      if (now < end) {
        setElection(activeSource);
      } else {
        setElection(null); 
      }
    } else {
      setElection(null);
    }
  }, [fetchedElection, createdElection]);

  useEffect(() => {
    if (!election) { setStatus(""); return; }
    const now = new Date();
    const start = new Date(election.startDate || election.startDateTime);
    const end = new Date(election.endDate || election.endDateTime);

    if (now < start) setStatus("Upcoming");
    else if (now >= start && now <= end) setStatus("Active");
    else setStatus("Completed");
  }, [election]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    const apiPayload = {
      electionName: formData.name,
      startDate: formData.startDateTime,
      endDate: formData.endDateTime
    };

    let result;
    if (formData.id) {
      // UPDATE MODE
      result = await dispatch(updateElection({ id: formData.id, formData: apiPayload }));
    } else {
      // CREATE MODE
      result = await dispatch(createElection(apiPayload));
    }
    
    if (createElection.fulfilled.match(result) || updateElection.fulfilled.match(result)) {
      setShowForm(false);
      setFormData(INITIAL_STATE);
      toast.success(formData.id ? "Election configuration updated." : "National election scheduled.");
      dispatch(fetchActiveElection()); // Refresh state
    } else {
      toast.error(result.payload || "Operation failed.");
    }
  };

  const formatDT = (dt) => {
    const d = new Date(dt);
    return isNaN(d.getTime()) ? "N/A" : d.toLocaleString([], { 
        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className="max-w-[1100px] mx-auto space-y-6 md:space-y-10 animate-in fade-in duration-700 pb-20 px-4 sm:px-6">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-50 rounded-full text-cyan-600 text-[10px] font-black uppercase tracking-widest mb-2">
            <ShieldCheck size={12} /> National Authority
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-gray-900 leading-none">
            Election <span className="text-cyan-600">Console</span>
          </h1>
        </div>

        {!showForm && (!election) && (
          <Button 
            disabled={isLoading}
            onClick={() => { setFormData(INITIAL_STATE); setShowForm(true); }}
            className="w-full sm:w-auto bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl px-8 h-12 font-bold shadow-lg shadow-cyan-100"
          >
            {isLoading ? <Loader2 className="animate-spin mr-2" /> : <Plus size={18} className="mr-2" />} 
            Schedule Election
          </Button>
        )}
      </div>

      {/* INLINE FORM */}
      {showForm && (
        <Card className="border-none shadow-2xl shadow-cyan-900/10 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-white animate-in slide-in-from-top duration-500">
          <CardContent className="p-0 flex flex-col md:flex-row">
            <div className="w-full md:w-1/3 bg-cyan-600 p-8 md:p-10 text-white flex flex-col justify-between text-left">
              <div>
                <Activity className="mb-4 opacity-50" size={28} />
                <h2 className="text-xl md:text-2xl font-black leading-tight uppercase">
                    {formData.id ? "Edit National Poll" : "Setup National Poll"}
                </h2>
                <p className="text-cyan-100 text-xs md:text-sm font-medium mt-3 leading-relaxed">
                  Modify the timeline for the national voting window.
                </p>
              </div>
            </div>
            <div className="w-full md:w-2/3 p-8 md:p-12 text-left relative bg-white">
              <button 
                disabled={isLoading}
                onClick={() => { setShowForm(false); setFormData(INITIAL_STATE); }} 
                className="absolute top-4 right-4 text-gray-300 hover:text-gray-900"
              >
                <X size={24} />
              </button>
              <div className="max-w-full">
                <CommonForm 
                  formControls={electionFormControls}
                  formData={formData}
                  setFormData={setFormData}
                  buttonText={isLoading ? "Processing..." : (formData.id ? "Update Schedule" : "Broadcast Schedule")}
                  isBtnDisabled={isFormInvalid || isLoading}
                  onSubmit={handleFormSubmit}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ELECTION DISPLAY */}
      {election && !showForm && (
        <div className="animate-in zoom-in-95 duration-700">
          <Card className="border-none shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08)] rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-white">
            <div className={`h-2 md:h-2.5 w-full ${
              status === "Active" ? "bg-emerald-500 animate-pulse" : 
              status === "Upcoming" ? "bg-cyan-500" : "bg-gray-300"
            }`} />
            
            <CardContent className="p-6 md:p-16 space-y-8 md:space-y-12 text-left">
              <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
                <div className="space-y-3 flex-1 w-full">
                  <Badge className={`px-3 py-1 rounded-full font-black uppercase text-[9px] tracking-widest border-none ${
                    status === "Active" ? "bg-emerald-100 text-emerald-700" : 
                    status === "Upcoming" ? "bg-cyan-100 text-cyan-700" : "bg-gray-100 text-gray-500"
                  }`}>
                    {status} Phase
                  </Badge>
                  <h2 className="text-3xl md:text-6xl font-black text-gray-900 tracking-tight leading-tight break-words">
                    {election.electionName || election.name}
                  </h2>
                </div>

                {status === "Upcoming" && (
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button 
                      disabled={isLoading}
                      onClick={() => { 
                        setFormData({
                          id: election.id, // CRITICAL: Setting ID for update mode
                          name: election.electionName || election.name,
                          startDateTime: election.startDate || election.startDateTime,
                          endDateTime: election.endDate || election.endDateTime
                        }); 
                        setShowForm(true); 
                      }} 
                      variant="outline" 
                      className="flex-1 sm:flex-none rounded-xl h-10 md:h-12 px-4 md:px-6 border-gray-100 text-gray-600 font-bold text-xs"
                    >
                      <Edit3 size={14} className="mr-2 text-cyan-600" /> Edit
                    </Button>
                  </div>
                )}
              </div>

              {/* TIME BOXES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="bg-gray-50/50 rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-gray-100 flex items-center gap-4 md:gap-6 transition-colors hover:bg-cyan-50/30">
                  <div className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-cyan-100/50 flex items-center justify-center text-cyan-600 shrink-0">
                    <Calendar size={20} className="md:size-[28px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest">Commencement</p>
                    <p className="text-lg md:text-2xl font-black text-gray-800 tracking-tight truncate">
                      {formatDT(election.startDate || election.startDateTime)}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50/50 rounded-[1.5rem] md:rounded-[2rem] p-6 md:p-8 border border-gray-100 flex items-center gap-4 md:gap-6 transition-colors hover:bg-red-50/30">
                  <div className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-red-50 flex items-center justify-center text-red-400 shrink-0">
                    <Clock size={20} className="md:size-[28px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest">Conclusion</p>
                    <p className="text-lg md:text-2xl font-black text-gray-800 tracking-tight truncate">
                      {formatDT(election.endDate || election.endDateTime)}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECURE STATUS FOOTER */}
              {status === "Active" && (
                <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 w-full md:w-auto text-left">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">System Health</p>
                      <div className="flex items-center gap-2">
                         <Badge className="bg-emerald-500 text-white border-none animate-pulse text-[10px] py-0 h-5">STABLE</Badge>
                         <span className="text-xs font-bold text-gray-600 uppercase">Operational</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Data Privacy</p>
                      <div className="flex items-center gap-2">
                        <Fingerprint size={16} className="text-cyan-600" />
                        <span className="text-xs font-bold text-gray-700 uppercase">Encrypted Sealing Active</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gray-50 px-6 py-3 rounded-xl border border-gray-200 w-full md:w-auto text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Results Status</p>
                    <p className="text-sm font-black text-gray-800 uppercase italic leading-none">Locked until Conclusion</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* EMPTY STATE */}
      {!election && !showForm && (
        <div className="py-20 bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center space-y-6 text-center">
          <Archive size={40} className="text-slate-300" />
          <div className="space-y-1 px-4">
             <h3 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">System Standby</h3>
             <p className="text-sm font-medium text-gray-500 max-w-xs mx-auto leading-relaxed">
               No active or upcoming national election detected. Setup a new poll to activate the voting system.
             </p>
          </div>
          <Button 
            disabled={isLoading}
            onClick={() => { setFormData(INITIAL_STATE); setShowForm(true); }} 
            className="bg-cyan-600 text-white rounded-xl h-12 px-10 font-bold transition-all shadow-lg shadow-cyan-100"
          >
            Setup Poll Now
          </Button>
        </div>
      )}
      <Footer />
    </div>
  );
}