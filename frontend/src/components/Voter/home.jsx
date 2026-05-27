import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    ShieldCheck,
    Vote,
    MapPin,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    Lock,
    Users,
    BarChart3,
    Globe,
    Database
} from "lucide-react";
import Footer from "@/components/common/footer";

// Assets
import vote1 from "@/assets/vote1.jpg";
import vote2 from "@/assets/vote2.jpg";
import vote3 from "@/assets/vote3.jpg";
import vote4 from "@/assets/vote4.jpg";
import vote5 from "@/assets/vote5.jpg";

const carouselImages = [vote1, vote2, vote3, vote4, vote5];

function Home() {
    const [current, setCurrent] = useState(0);
    const infoSectionRef = useRef(null);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % carouselImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = () => setCurrent((prev) => (prev + 1) % carouselImages.length);
    const prevSlide = () => setCurrent((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);

    return (
        <div className="w-full bg-white font-sans overflow-x-hidden">

            {/* 1. HERO SECTION - MATCHED BACKGROUNDS */}
            <section className="w-full flex flex-col lg:flex-row border-b border-gray-100 lg:h-[75vh] min-h-[550px]">

                {/* LEFT: CONTENT - Fixed Alignment */}
                <div className="flex-1 flex flex-col justify-center p-8 md:p-12 lg:p-20 bg-gradient-to-br from-white to-cyan-50/30">
                    
                    {/* Badge - Centered on mobile/md, Left on lg */}
                    <div className="flex justify-center lg:justify-start w-full mb-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-100 rounded-full text-cyan-700 text-[10px] font-black uppercase tracking-widest">
                            <ShieldCheck className="h-3 w-3" /> Certified Secure
                        </div>
                    </div>

                    {/* Heading - Centered on mobile/md, Left on lg */}
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-gray-900 leading-tight tracking-tight text-center lg:text-left">
                        Next-Gen <br />
                        <span className="text-cyan-600">Digital Voting</span>
                    </h1>

                    {/* Description - Left aligned always */}
                    <p className="text-base md:text-lg text-gray-500 max-w-md leading-relaxed text-left mx-auto lg:mx-0 mt-6">
                        The official tamper-proof platform. Experience a fast, secure, and fully transparent democratic process for every citizen.
                    </p>

                    {/* Button - Left aligned always */}
                    <div className="flex justify-start w-full pt-4">
                        <Button
                            size="lg"
                            onClick={() => infoSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                            className="bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl px-10 h-14 shadow-lg shadow-cyan-200 text-lg font-bold transition-all hover:scale-105"
                        >
                            Get Started
                        </Button>
                    </div>
                </div>

                {/* RIGHT: CAROUSEL - Buttons Always Visible */}
                <div className="flex-1 relative w-full aspect-square md:aspect-video lg:h-full bg-gradient-to-br from-white to-cyan-50/30 overflow-hidden">
                    {carouselImages.map((img, i) => (
                        <div
                            key={i}
                            className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out flex items-center justify-center ${
                                i === current ? "opacity-100 z-10" : "opacity-0 z-0"
                            }`}
                        >
                            <img
                                src={img}
                                className="max-w-full max-h-full object-contain p-4 drop-shadow-xl"
                                alt={`Election Encouragement ${i + 1}`}
                            />
                        </div>
                    ))}

                    {/* NAVIGATION - Permanent Visibility */}
                    <div className="absolute bottom-6 right-6 flex gap-2 z-30">
                        <button 
                            onClick={prevSlide} 
                            className="h-10 w-10 rounded-lg bg-white/70 backdrop-blur-md text-cyan-700 flex items-center justify-center hover:bg-cyan-600 hover:text-white transition-all shadow-md border border-cyan-100"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button 
                            onClick={nextSlide} 
                            className="h-10 w-10 rounded-lg bg-white/70 backdrop-blur-md text-cyan-700 flex items-center justify-center hover:bg-cyan-600 hover:text-white transition-all shadow-md border border-cyan-100"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>

                    {/* INDICATORS - Permanent Visibility */}
                    <div className="absolute bottom-6 left-6 flex gap-1.5 z-30">
                        {carouselImages.map((_, i) => (
                            <div
                                key={i}
                                className={`h-1.5 transition-all duration-300 rounded-full ${
                                    i === current ? "w-8 bg-cyan-500" : "w-2 bg-cyan-200"
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* 2. CORE FEATURES */}
            <section className="w-full py-16 px-8 border-b bg-white">
                <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {[
                        { icon: Lock, title: "Secure", desc: "Encryption protecting every ballot cast." },
                        { icon: ShieldCheck, title: "Tamper-Proof", desc: "Read-only ledger prevents data alteration." },
                        { icon: BarChart3, title: "Transparent", desc: "Live monitoring for public trust." },
                        { icon: CheckCircle2, title: "Verified", desc: "Identity checks via National Registry." },
                    ].map((item, i) => (
                        <div key={i} className="flex flex-col items-center text-center space-y-3 group">
                            <div className="h-14 w-14 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-all">
                                <item.icon className="h-7 w-7" />
                            </div>
                            <h4 className="font-bold text-gray-800 uppercase tracking-widest text-[10px] group-hover:text-cyan-600 transition-colors">{item.title}</h4>
                            <p className="text-xs text-gray-600 leading-relaxed px-2">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 3. THE VISION */}
            <section ref={infoSectionRef} className="w-full py-20 px-8 lg:px-24 bg-cyan-50/20 text-center">
                <div className="max-w-3xl mx-auto space-y-6">
                    <h2 className="text-[10px] font-black text-cyan-600 uppercase tracking-[0.5em]">The Future</h2>
                    <h3 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">Digital Democracy is Here</h3>
                    <p className="text-gray-500 text-base leading-relaxed">
                        By digitizing the ballot box, we eliminate geographical barriers. SecureVote ensures
                        every eligible citizen has a seat at the table with speed, privacy, and total accuracy.
                    </p>
                </div>
            </section>

            {/* 4. VOTING PROCESS */}
            <section className="w-full py-20 px-8 lg:px-24 bg-white text-center">
                <h3 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-16 uppercase tracking-tight">Casting Your Vote</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {[
                        { icon: Vote, title: "Vote Now", desc: "Click the button in your dashboard to start." },
                        { icon: MapPin, title: "Auto-Booth", desc: "System identifies your constituency automatically." },
                        { icon: Users, title: "Selection", desc: "Choose your candidate from the verified list." },
                        { icon: CheckCircle2, title: "Confirmation", desc: "Hash your ballot via HMAC-256 integrity." },
                    ].map((step, idx) => (
                        <div key={idx} className="flex flex-col items-center space-y-4 group">
                            <div className="h-16 w-16 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-cyan-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                <step.icon className="h-8 w-8" />
                            </div>
                            <h4 className="text-lg font-bold text-gray-800">{step.title}</h4>
                            <p className="text-xs text-gray-600 leading-relaxed px-4">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. TECHNICAL SECURITY */}
            <section className="w-full py-16 px-6 lg:px-24 bg-gray-900 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-cyan-500/10 blur-[80px]" />
                <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center gap-12">
                    <div className="flex-1 space-y-6 text-center lg:text-left z-10">
                        <h2 className="text-3xl md:text-5xl font-black leading-tight">Security & <br className="hidden md:block" /> Data Integrity</h2>
                        <div className="space-y-2">
                            {[
                                { icon: ShieldCheck, title: "HMAC SHA-256", desc: "Keyed-hash authentication for transit integrity." },
                                { icon: Globe, title: "Global Standard", desc: "Verified WCAG 2.1 citizen standards." },
                                { icon: Database, title: "Immutable Table", desc: "Read-only records prevent post-vote alteration." },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all">
                                    <div className="h-10 w-10 rounded-xl bg-white/10 flex-shrink-0 flex items-center justify-center text-cyan-400">
                                        <item.icon className="h-5 w-5" />
                                    </div>
                                    <div className="text-left">
                                        <h5 className="font-bold text-sm">{item.title}</h5>
                                        <p className="text-gray-400 text-[11px]">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="w-full max-w-[300px] flex-1">
                        <div className="relative aspect-square md:aspect-auto md:py-16 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center text-center shadow-2xl overflow-hidden p-8">
                            <ShieldCheck className="h-16 w-16 md:h-24 md:w-24 text-cyan-500 mb-6 animate-pulse" />
                            <h3 className="text-2xl md:text-3xl font-bold mb-2 uppercase italic leading-none">Secure<span className="text-cyan-600">Vote</span></h3>
                            <p className="text-cyan-100/60 text-[10px] uppercase tracking-[0.2em] font-black">Official HMAC-256 Protocol</p>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}

export default Home;