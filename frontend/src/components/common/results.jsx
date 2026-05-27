import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllElections } from "@/store/election-slice"; 
import { 
  Card, CardContent, CardFooter, CardHeader, CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, ChevronRight, TrendingUp,
  Users, Archive, Clock, Loader2
} from "lucide-react";
import Footer from "@/components/common/footer";

export default function VoterResults() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Connect to the same Redux store as Admin
  const { electionList, isLoading: electionsLoading } = useSelector((state) => state.election);

  useEffect(() => {
    dispatch(fetchAllElections());
  }, [dispatch]);

  // Logic: Show only concluded elections that HAVE declared results
  // Reversed to show Latest to Oldest
  const archivedElections = [...electionList]
    .filter((e) => {
      const now = new Date();
      const end = new Date(e.endDate);
      return now > end && e.resultDeclared; // Only declared for voters
    })
    .reverse();

  const formatDT = (dt) => new Date(dt).toLocaleString([], { 
    dateStyle: 'medium', 
    timeStyle: 'short' 
  });

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-8 px-4 md:px-6 py-8 animate-in fade-in duration-500 italic text-left min-h-screen flex flex-col">
      
      {/* --- HEADER SECTION (Consistent with Admin) --- */}
      <section className="relative overflow-hidden bg-white border border-cyan-100 rounded-[2.5rem] p-8 md:p-14 shadow-sm">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-100/40 blur-[100px] rounded-full" />
        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-50 rounded-full text-cyan-600 text-[10px] font-black uppercase tracking-widest border border-cyan-100">
            <Archive className="h-3 w-3" /> Public Archives
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-gray-900 leading-none uppercase">
              Election <span className="text-cyan-600">Results_</span>
            </h1>
            <p className="text-gray-500 text-sm md:text-base max-w-lg mx-auto leading-relaxed font-medium italic">
              Explore official records and verified analytics from concluded National election cycles.
            </p>
          </div>
        </div>
      </section>

      {/* --- CONTENT AREA --- */}
      <div className="flex-1">
        {electionsLoading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="animate-spin text-cyan-600" size={48} />
            <p className="text-[10px] font-black text-cyan-600 uppercase tracking-widest animate-pulse">Retrieving Archives...</p>
          </div>
        ) : archivedElections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {archivedElections.map((election, index) => (
              <Card key={election.id} className="group flex flex-col border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 rounded-[2rem] overflow-hidden bg-white">
                <CardHeader className="p-6 pb-2">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        {index === 0 && <Badge className="bg-amber-100 text-amber-700 border-none font-bold uppercase text-[9px] px-2 rounded-full">Most Recent</Badge>}
                        <Badge className="bg-cyan-50 text-cyan-700 border-none font-bold uppercase text-[9px] px-2 rounded-full">Verified</Badge>
                      </div>
                      <div className="flex flex-col gap-1 text-[9px] font-bold text-gray-400 uppercase tracking-tight">
                        <span className="flex items-center gap-1.5">
                          <Calendar size={12} className="text-cyan-600"/> Polling Start: {formatDT(election.startDate)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock size={12} className="text-slate-400"/> Polling End: {formatDT(election.endDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-black text-gray-900 group-hover:text-cyan-600 transition-colors tracking-tight uppercase leading-tight">
                    {election.electionName}
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-6 flex-1 pt-4">
                  <div className="bg-gray-50 rounded-2xl p-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                      <p className="font-bold text-gray-800 text-xs truncate uppercase italic">Results Live</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Audit</p>
                      <p className="font-bold text-gray-800 text-xs uppercase italic">Verified</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-[11px] border-t border-gray-100 mt-6 pt-4 px-1">
                    <div className="flex items-center gap-2 text-gray-500 font-bold uppercase">
                      <Users size={14} className="text-cyan-600" /> Public Record
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 font-bold uppercase">
                      <TrendingUp size={14} className="text-cyan-600" /> Tally Sealed
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-6 mt-auto">
                  <Button 
                    onClick={() => navigate(`/voter/results/${election.id}`)} 
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white h-14 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-2 group shadow-lg"
                  >
                    View Detailed Analytics <ChevronRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-center space-y-6 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100">
            <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center shadow-xl text-slate-300">
              <Archive size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900 uppercase">Archives Empty</h3>
              <p className="text-slate-400 text-sm font-medium uppercase tracking-widest text-center">
                Detailed results will appear here once the administrative tally is released.
              </p>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}