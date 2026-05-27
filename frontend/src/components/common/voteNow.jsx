import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchVoterCandidates } from "@/store/candidate-slice";
import { submitVote, resetVoteState } from "@/store/vote-slice";
import { fetchUserProfile as fetchVoterApi } from '@/store/user-slice';
import { fetchUserProfile as fetchAdminApi } from '@/store/admin-slice';
import { 
  Card, CardContent, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner"; 
import { ShieldCheck, CheckCircle2, User, X, MapPin, Landmark, History, Clock, Loader2 } from "lucide-react";

export default function VoteNow({ user, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [isAgreed, setIsAgreed] = useState(false);

  // 1. SELECTORS
  const { user: authUser } = useSelector((state) => state.auth);
  const { currentElection } = useSelector((state) => state.election);
  const { list: candidates, isLoading: candidatesLoading } = useSelector((state) => state.candidate);
  const { isSubmitting, isSuccess, error: voteError } = useSelector((state) => state.vote);
  console.log(candidates);
  // Identify source based on authRole
  const isCurrentlyAdmin = authUser?.role?.toUpperCase() === "ADMIN";
  const profileState = useSelector((state) => isCurrentlyAdmin ? state.admin : state.user);
  const fullProfile = profileState?.user;

  // 2. INITIAL FETCH
  useEffect(() => {
    // Use authUser.id as per your console log data
    const targetId = authUser?.id;

    if (currentElection?.id && targetId) {
      // Fetch Ballot candidates
      dispatch(fetchVoterCandidates({ electionId: currentElection.id, userId: targetId }));
      
      // Fetch Profile for constituency verification
      if (isCurrentlyAdmin) {
        dispatch(fetchAdminApi(targetId));
      } else {
        dispatch(fetchVoterApi(targetId));
      }
    }

    document.body.style.overflow = "hidden";
    return () => { 
      document.body.style.overflow = "unset";
      dispatch(resetVoteState());
    };
  }, [currentElection?.id, authUser?.id, isCurrentlyAdmin, dispatch]);

  // 3. HANDLE API STATUS
  useEffect(() => {
    if (isSuccess) {
      toast.success("Vote Cast Successfully! Security Seal Applied. 🎉");
      onClose();
      navigate("/"); 
    }
    if (voteError) {
      toast.error(voteError);
    }
  }, [isSuccess, voteError, onClose, navigate]);

  // 4. SUBMIT ACTION
  const handleCastVote = () => {
    if (!fullProfile?.constituency?.id) {
      toast.error("Constituency details not verified yet. Please wait.");
      return;
    }

    if (!selectedCandidateId || !isAgreed || !currentElection || !authUser) return;

    const votePayload = {
      electionId: currentElection.id,
      constituency: fullProfile.constituency.id, 
      userId: authUser.id, // Using the key from your auth object
      candidateId: selectedCandidateId,
    };

    dispatch(submitVote(votePayload));
  };

  const StatusMessage = ({ icon: Icon, title, message, colorClass }) => (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 animate-in fade-in zoom-in-95">
      <div className={`h-16 w-16 rounded-2xl bg-gray-50 flex items-center justify-center ${colorClass}`}>
        <Icon size={32} />
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-500 leading-relaxed max-w-[280px] mx-auto">{message}</p>
      </div>
      <Button onClick={onClose} variant="outline" className="mt-4 rounded-xl px-8 border-gray-200">
        Close Window
      </Button>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[150] p-4 sm:p-6">
      <Card className="w-full max-w-lg h-auto max-h-[90dvh] flex flex-col shadow-2xl border-none bg-white animate-in zoom-in-95 duration-300 overflow-hidden">
        
        <CardHeader className="bg-[#159BB8] text-white p-5 shrink-0 relative text-center">
          <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-black/10 rounded-full transition-colors">
            <X size={22} />
          </button>
          
          <CardTitle className="text-xl font-black italic tracking-tighter leading-none flex items-center justify-center gap-2">
             <ShieldCheck size={20} /> SecureVote Booth
          </CardTitle>
          
          {currentElection && (
            <div className="flex flex-col items-center gap-2 mt-3 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase">
                  <span className="opacity-80 tracking-widest">{currentElection.electionName}</span>
                  <div className="w-1 h-1 rounded-full bg-cyan-300" />
                  <span className="bg-black/20 px-2 py-0.5 rounded-full border border-white/10 flex items-center gap-1">
                    <MapPin size={10} /> {user?.constituency?.name || "Verifying..."}
                  </span>
                </div>
            </div>
          )}
        </CardHeader>

        <CardContent className="flex-1 min-h-0 flex flex-col p-4 overflow-hidden">
          {candidatesLoading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="animate-spin text-[#159BB8]" size={40} />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Compiling Ballot...</p>
             </div>
          ) : !currentElection ? (
            <StatusMessage 
              icon={Landmark} 
              title="No Active Elections" 
              message="There are currently no live elections scheduled for your constituency." 
              colorClass="text-gray-400" 
            />
          ) : (
            <div className="flex flex-col h-full overflow-hidden">
              <h3 className="text-center text-[9px] font-black text-gray-400 uppercase tracking-[0.3em] mb-4 shrink-0">
                Select Your Representative
              </h3>
              
              <ScrollArea className="flex-1 w-full overflow-y-auto pr-2">
                <div className="flex flex-col gap-3 px-1 py-1">
                  {candidates.map((candidate) => (
                    <div 
                      key={candidate.candidateId}
                      onClick={() => !isSubmitting && setSelectedCandidateId(candidate.candidateId)}
                      className={`group flex items-center gap-4 p-4 rounded-xl transition-all border-2 ${
                        selectedCandidateId === candidate.candidateId 
                        ? "border-[#159BB8] bg-cyan-50/50" 
                        : "border-gray-50 hover:border-gray-100 bg-white"
                      } cursor-pointer ${isSubmitting ? "opacity-50" : ""}`}
                    >
                      <div className={`h-14 w-14 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center border-2 transition-all ${
                        selectedCandidateId === candidate.candidateId ? "border-[#159BB8] shadow-md scale-105" : "border-gray-100"
                      }`}>
                        {candidate.profileImage ? (
                          <img 
                            src={candidate.profileImage} 
                            alt={candidate.candidateName} 
                            className="h-full w-full object-cover"
                            onError={(e) => { e.target.src = ""; e.target.className = "hidden"; }} 
                          />
                        ) : (
                          <div className="bg-slate-100 h-full w-full flex items-center justify-center text-slate-300">
                             <User size={24} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <p className="font-extrabold text-gray-900 truncate text-sm">{candidate.candidateName}</p>
                        <p className={`text-[9px] font-bold uppercase mt-0.5 ${
                          selectedCandidateId === candidate.candidateId ? "text-[#159BB8]" : "text-gray-400"
                        }`}>
                          {candidate.partyName}
                        </p>
                      </div>
                      {selectedCandidateId === candidate.candidateId && (
                        <CheckCircle2 className="text-[#159BB8] h-5 w-5 fill-white shrink-0 animate-in zoom-in duration-200" />
                      )}
                    </div>
                  ))}
                  {candidates.length === 0 && (
                     <p className="text-center py-10 text-xs font-bold text-gray-400 uppercase">No candidates found in this constituency.</p>
                  )}
                </div>
              </ScrollArea>

              <div className="mt-4 p-4 bg-cyan-50/40 border border-cyan-100 rounded-xl shrink-0">
                <div className="flex items-start gap-3 text-left">
                  <Checkbox 
                    id="terms" 
                    checked={isAgreed} 
                    onCheckedChange={(checked) => setIsAgreed(!!checked)} 
                    disabled={isSubmitting}
                    className="h-5 w-5 mt-0.5 border-2 border-cyan-300 data-[state=checked]:bg-[#159BB8]" 
                  />
                  <label htmlFor="terms" className="flex-1 cursor-pointer">
                    <p className="text-[10px] text-cyan-800 font-black uppercase">Confirm Selection</p>
                    <p className="text-[9px] text-cyan-700/80 leading-tight font-medium mt-0.5">
                      Your vote is final and cannot be altered once sealed.
                    </p>
                  </label>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        {currentElection && candidates.length > 0 && (
          <CardFooter className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3 shrink-0">
            <Button variant="outline" className="flex-1 h-12 font-black uppercase text-[10px] text-gray-400 rounded-xl" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              className="flex-1 h-12 bg-[#159BB8] hover:bg-[#12869e] text-white font-black uppercase text-[10px] rounded-xl shadow-lg disabled:opacity-30" 
              disabled={!selectedCandidateId || !isAgreed || isSubmitting} 
              onClick={handleCastVote}
            >
              {isSubmitting ? (
                 <div className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Sealing Vote...
                 </div>
              ) : "Cast My Vote"}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}