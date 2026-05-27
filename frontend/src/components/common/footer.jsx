import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { 
  ShieldCheck, Mail, Phone, Scale, Landmark, 
  ShieldAlert, ChevronDown, ChevronUp 
} from "lucide-react";

const legalContent = {
  terms: "SecureVote 2026 is a read-only ledger. Once a vote is cast, it is immutable and hashed to prevent unauthorized changes.",
  foia: "Public participation data is available. Personal voting choices are encrypted and exempt from FOIA to maintain ballot secrecy.",
  sitemap: "Home, Candidates, Live Results, Voter Profile, Security Protocol, Technical Support."
};

function Footer() {
  const [activeTab, setActiveTab] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const role = user?.role?.toUpperCase();
  const isAdmin = role === "ADMIN";

  // Configuration for dynamic links
  const servicesConfig = isAdmin ? {
    heading: "Admin Services",
    links: [
      { to: "/admin/elections", label: "Manage Elections" },
      { to: "/admin/candidates", label: "Candidate Desk" },
      { to: "/admin/users", label: "User Management" },
    ]
  } : {
    heading: "Voter Services",
    links: [
      { to: "/voter/home", label: "Home" },
      { to: "/voter/candidates", label: "My Candidates" },
      { to: "/voter/results", label: "Live Results" },
    ]
  };

  return (
    <footer className="w-full border-t border-gray-100 bg-white mt-auto font-sans">
      <div className="w-full px-6 py-16 md:px-12 lg:px-24 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-center md:text-left">
          
          {/* BRANDING - Static */}
          <div className="flex flex-col items-center md:items-start space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-600 text-white shadow-xl shadow-cyan-100">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div className="text-left">
                <span className="text-2xl font-black text-gray-900 tracking-tighter">Secure<span className="text-cyan-600">Vote</span></span>
                <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] block">© 2026 Platform</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs uppercase font-bold">
              National Election Commission authorized digital infrastructure for a tamper-proof democracy.
            </p>
          </div>

          {/* DYNAMIC SERVICES SECTION */}
          <div className="flex flex-col items-center">
            <h4 className="font-black text-gray-900 mb-6 text-sm uppercase tracking-widest underline decoration-cyan-500 decoration-4 underline-offset-8">
                {servicesConfig.heading}
            </h4>
            <ul className="space-y-4 text-sm font-black uppercase tracking-widest text-gray-600">
              {servicesConfig.links.map((link) => (
                <li key={link.to}>
                    <NavLink to={link.to} className="hover:text-cyan-600 transition-colors">
                        {link.label}
                    </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* COMPLIANCE - Static */}
          <div className="flex flex-col items-center">
            <h4 className="font-bold text-gray-900 mb-6 text-sm uppercase tracking-widest">Compliance</h4>
            <ul className="space-y-4 text-sm text-gray-600 font-medium uppercase font-black tracking-widest">
              <li className="flex items-center gap-2 justify-center md:justify-start"><Landmark className="h-4 w-4 text-cyan-500" /> Election Law 2026</li>
              <li className="flex items-center gap-2 justify-center md:justify-start"><ShieldAlert className="h-4 w-4 text-cyan-500" /> HMAC-256 Hashed</li>
              <li className="flex items-center gap-2 justify-center md:justify-start"><Scale className="h-4 w-4 text-cyan-500" /> Voting Rights</li>
            </ul>
          </div>

          {/* ASSISTANCE - Static */}
          <div className="flex flex-col items-center md:items-end">
            <h4 className="font-bold text-gray-900 mb-6 text-sm uppercase tracking-widest">Assistance</h4>
            <div className="space-y-4 text-sm text-center md:text-right">
              <div className="inline-flex items-center gap-3 p-3 bg-cyan-50 rounded-xl border border-cyan-100">
                <Phone className="h-4 w-4 text-cyan-600" />
                <span className="font-black text-cyan-900">1-800-VOTE-2026</span>
              </div>
              <div className="flex items-center justify-center md:justify-end gap-3 text-gray-500 font-black uppercase text-[10px]">
                <Mail className="h-4 w-4 text-cyan-500" /> 
                <span>helpdesk@elections.gov</span>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE LEGAL CONTENT - Static */}
        <div className="mt-16 pt-8 border-t border-gray-100">
          <div className="flex justify-center md:justify-start gap-10 mb-4">
            {['terms', 'foia', 'sitemap'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(activeTab === tab ? null : tab)}
                className={`text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all ${activeTab === tab ? 'text-cyan-600' : 'text-gray-400 hover:text-cyan-600'}`}
              >
                {tab} {activeTab === tab ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            ))}
          </div>
          {activeTab && (
            <div className="p-6 bg-cyan-50/50 rounded-2xl text-[10px] font-bold uppercase text-gray-600 leading-loose animate-in fade-in slide-in-from-top-2">
              <span className="text-cyan-700 mr-2">[{activeTab}]:</span> {legalContent[activeTab]}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

export default Footer;