import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { fetchAnalytics } from '@/store/analytics-slice';
import { fetchStates, fetchCities } from '@/store/location-slice';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart,
  Pie, ResponsiveContainer, Cell, Tooltip, Label
} from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Landmark, ListFilter, Loader2, MapPin, DatabaseBackup, Award } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ElectionAnalytics() {
  const { id } = useParams();
  const dispatch = useDispatch();

  // Data from Redux
  const { national, statesData, isLoading } = useSelector(state => state.analytics);
  const { states: dropdownStates, cities: dropdownCities } = useSelector(state => state.location);

  const [viewLevel, setViewLevel] = useState("national");
  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedConstName, setSelectedConstName] = useState("");

  useEffect(() => {
    if (id) {
      dispatch(fetchAnalytics(id));
      dispatch(fetchStates());
    }
  }, [id, dispatch]);

  // Find detailed metrics for a specific constituency
  const currentConstMetrics = useMemo(() => {
    if (viewLevel === "national" || !selectedStateName || !selectedConstName || !statesData) return null;
    return statesData[selectedStateName]?.constituencies?.find(c => c.name === selectedConstName);
  }, [viewLevel, selectedStateName, selectedConstName, statesData]);

  // Handle State Change: Fetch relevant cities
  const handleStateSelection = (stateName) => {
    setSelectedStateName(stateName);
    const stateObj = dropdownStates.find(s => s.name === stateName);
    if (stateObj) {
      dispatch(fetchCities(stateObj.id));
      setSelectedConstName(""); // Reset constituency on state change
    }
  };

  // Determine which data to show in charts
  const activeStats = viewLevel === "national" ? national : (statesData[selectedStateName] || null);

  // Calculate National Winner (Top party in registry)
  const nationalWinner = national?.fullRegistry?.[0]?.party || "Calculating...";

  // Loading State
  if (isLoading || !national) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white italic">
      <Loader2 className="animate-spin text-cyan-600 mb-4" size={48} />
      <p className="font-black uppercase text-[10px] tracking-widest">Compiling Encrypted Archives...</p>
    </div>
  );

  const renderEmptyState = (message) => (
    <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-slate-300 space-y-4 animate-in fade-in duration-700">
      <DatabaseBackup size={48} strokeWidth={1.5} />
      <p className="text-[11px] font-black uppercase tracking-widest italic text-center px-10">{message}</p>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] p-4 md:p-8 italic antialiased text-left">
      <div className="max-w-7xl mx-auto w-full space-y-6 animate-in fade-in duration-500">

        {/* --- DYNAMIC HEADER --- */}
        <header className="bg-slate-900 rounded-[3rem] p-8 md:p-12 text-white shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-8 relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-cyan-500/10 blur-[100px] rounded-full" />

          <div className="text-left relative z-10 flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge className="bg-cyan-500/20 text-cyan-400 border-none font-black text-[9px] uppercase tracking-widest">Live Audit Active</Badge>
            </div>
            <h1 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter leading-none">
              {viewLevel === 'national' ? 'National' : selectedStateName || 'State'} <span className="text-cyan-400">Portal_</span>
            </h1>

            <div className="flex flex-wrap gap-4 mt-6">
              {viewLevel === 'national' && (
                <div className="bg-cyan-600/20 px-5 py-3 rounded-[1.5rem] border border-cyan-500/30 flex items-center gap-4">
                  <div className="bg-cyan-500 p-2 rounded-lg text-slate-900"><Award size={20} /></div>
                  <div>
                    <p className="text-[8px] font-black text-cyan-200 uppercase leading-none">Winner Projection</p>
                    <p className="text-xl font-black text-white uppercase tracking-tight">{nationalWinner}</p>
                  </div>
                </div>
              )}
              <div className="bg-cyan-600/20 px-5 py-3 rounded-[1.5rem] border border-cyan-500/30 flex items-center gap-4">
                <div className="bg-slate-800 p-2 rounded-lg text-cyan-400 border border-white/10">
                  <Landmark size={20} />
                </div>
                <div>
                  <p className="text-[8px] font-black text-cyan-200 uppercase leading-none">
                    {viewLevel === 'national' ? 'Total System States' : 'Total Seats'}
                  </p>
                  <p className="text-xl font-black text-white uppercase tracking-tight">
                    {/* WE USE THE LENGTH OF OUR DROPDOWN DATA HERE */}
                    {viewLevel === 'national' ? dropdownStates.length : dropdownCities.length}
                  </p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-[1.5rem] text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase leading-none mb-1">Total Turnout</p>
                <p className="text-2xl font-black text-cyan-400">{activeStats ? activeStats.turnout.toFixed(1) : "0.0"}%</p>
              </div>
              <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-[1.5rem] text-center">
                <p className="text-[8px] font-black text-slate-500 uppercase leading-none mb-1">Seats Tally</p>
                <p className="text-2xl font-black text-white">{activeStats ? activeStats.totalSeats : "0"}</p>
              </div>
            </div>
          </div>

          <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 relative z-10 backdrop-blur-md">
            <button onClick={() => setViewLevel("national")} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase transition-all duration-300 ${viewLevel === 'national' ? 'bg-cyan-600 text-white shadow-xl' : 'text-slate-400 hover:text-white'}`}>National</button>
            <button onClick={() => setViewLevel("state")} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase transition-all duration-300 ${viewLevel === 'state' ? 'bg-cyan-600 text-white shadow-xl' : 'text-slate-400 hover:text-white'}`}>State View</button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* --- LEFT COLUMN: VISUALIZATIONS --- */}
          <div className="lg:col-span-8 space-y-6">

            {/* SEAT DISTRIBUTION BAR CHART */}
            <Card className="rounded-[2.5rem] p-8 border-none bg-white shadow-xl">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
                <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2 italic"><Landmark size={14} /> Seat Distribution</h3>
                {viewLevel === 'state' && (
                  <Select value={selectedStateName} onValueChange={handleStateSelection}>
                    <SelectTrigger className="w-56 bg-slate-50 border-none font-black text-[10px] uppercase italic rounded-xl focus:ring-0 shadow-sm"><SelectValue placeholder="Select State Region" /></SelectTrigger>
                    <SelectContent className="border-none shadow-2xl">
                      {dropdownStates.map(s => <SelectItem key={s.id} value={s.name} className="uppercase font-bold text-[10px] italic">{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {activeStats && activeStats.chartData.length > 0 ? (
                <div className="h-80 w-full">
                  <ResponsiveContainer>
                    <BarChart data={activeStats.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                      <CartesianGrid vertical={false} stroke="#f1f5f9" strokeDasharray="3 3" />
                      <XAxis dataKey="party" axisLine={false} tickLine={false} fontSize={10} fontWeight="black" dy={10}>
                        <Label value="Political Organization" offset={-15} position="insideBottom" fontSize={9} fontWeight="bold" fill="#94a3b8" />
                      </XAxis>
                      <YAxis axisLine={false} tickLine={false} fontSize={10} fontWeight="black">
                        <Label value="Seats Secured" angle={-90} position="insideLeft" fontSize={9} fontWeight="bold" fill="#94a3b8" style={{ textAnchor: 'middle' }} />
                      </YAxis>
                      <Tooltip
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }}
                      />
                      <Bar dataKey="seats" radius={[10, 10, 0, 0]} barSize={45} animationDuration={1500}>
                        {activeStats.chartData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : renderEmptyState(selectedStateName ? `No records found for ${selectedStateName}` : "Select a region to load distribution data")}
            </Card>

            {/* VOTE SHARE PIE CHART */}
            <Card className="rounded-[2.5rem] p-8 border-none bg-white shadow-xl">
              <h3 className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-10 italic">Vote Share Matrix</h3>
              {activeStats && activeStats.chartData.length > 0 ? (
                <div className="flex flex-col md:flex-row items-center justify-around gap-12">
                  <div className="h-72 w-72">
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={activeStats.chartData}
                          dataKey="pct"
                          nameKey="party"
                          innerRadius="65%"
                          outerRadius="95%"
                          paddingAngle={8}
                          stroke="none"
                          animationBegin={200}
                        >
                          {activeStats.chartData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, 'Share']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* PARTY COLOR LEGEND */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-[200px]">
                    {activeStats.chartData.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="w-4 h-4 rounded-md shrink-0 shadow-sm" style={{ backgroundColor: item.fill }} />
                        <div className="min-w-0">
                          <p className="text-[9px] font-black uppercase italic text-slate-800 truncate">{item.party}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase leading-none">{item.pct.toFixed(1)}% Share</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : renderEmptyState("Insufficient polling data for matrix analysis")}
            </Card>
          </div>

          {/* --- RIGHT COLUMN: REGISTRY & PRECINCT --- */}
          <div className="lg:col-span-4 h-full">
            <Card className="rounded-[2.5rem] p-8 bg-white border-none shadow-xl h-full flex flex-col min-h-[700px]">
              {viewLevel === 'national' ? (
                <div className="flex flex-col h-full">
                  <h3 className="text-[11px] font-black uppercase text-slate-400 mb-8 flex items-center gap-2 italic"><ListFilter size={16} /> National Registry</h3>
                  <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                    {activeStats.fullRegistry.map((p, i) => (
                      <div key={i} className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 hover:border-cyan-200 transition-all group">
                        <div className="flex justify-between text-[11px] font-black uppercase italic mb-3">
                          <span className="group-hover:text-cyan-600 transition-colors">{p.party}</span>
                          <span className="text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-lg">{p.seats} Seats</span>
                        </div>
                        <Progress value={(p.seats / activeStats.totalSeats) * 100} className="h-2 bg-slate-200" />
                        <div className="flex justify-between mt-3 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                          <span>Verified Tally</span>
                          <span>{p.pct.toFixed(1)}% Popular Vote</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col h-full space-y-6">
                  <h3 className="text-[11px] font-black uppercase text-slate-400 flex items-center gap-2 italic"><MapPin size={16} /> Precinct View</h3>
                  <Select value={selectedConstName} onValueChange={setSelectedConstName}>
                    <SelectTrigger className="bg-slate-900 text-white rounded-2xl h-16 font-black uppercase text-[10px] shadow-lg focus:ring-0 border-none transition-transform active:scale-95">
                      <SelectValue placeholder="Select Constituency" />
                    </SelectTrigger>
                    <SelectContent className="border-none shadow-2xl rounded-2xl">
                      {dropdownCities.map(c => <SelectItem key={c.id} value={c.name} className="font-bold text-[10px] uppercase italic py-3">{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>

                  <div className="flex-1 flex flex-col">
                    {!selectedConstName ? (
                      renderEmptyState("Select a constituency to view precinct records")
                    ) : !currentConstMetrics ? (
                      renderEmptyState(`No recorded data found for ${selectedConstName}`)
                    ) : (
                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="mb-8 p-6 bg-cyan-50 rounded-[2rem] border border-cyan-100">
                          <p className="text-[9px] font-black text-cyan-600 uppercase mb-1">Local Precinct Turnout</p>
                          <p className="text-3xl font-black text-slate-900 tracking-tighter">{currentConstMetrics.turnout.toFixed(1)}%</p>
                        </div>
                        <div className="space-y-8">
                          {currentConstMetrics.candidates.map((can, i) => (
                            <div key={i} className="space-y-3 p-2">
                              <div className="flex justify-between items-end gap-2 text-left">
                                <div className="min-w-0">
                                  <p className="text-[10px] font-black text-cyan-600 uppercase truncate leading-none mb-1">{can.party}</p>
                                  <p className="font-bold text-sm uppercase leading-tight truncate text-slate-900">{can.name}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-2xl font-black leading-none tracking-tighter">{can.pct.toFixed(1)}%</p>
                                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${can.status === 'Winner' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-300'}`}>{can.status}</span>
                                </div>
                              </div>
                              <Progress value={can.pct} className={`h-2.5 ${can.status === 'Winner' ? 'bg-cyan-600' : 'bg-slate-100'}`} />
                              <div className="flex justify-between items-center">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{can.votes} Raw Votes Cast</p>
                                {can.status === 'Winner' && <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* CUSTOM SCROLLBAR STYLING */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
}