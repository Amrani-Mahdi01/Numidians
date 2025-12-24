import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Zap, Code2, Rocket, Star } from "lucide-react";
import numidiansLogo from "@/assets/numidians-logo.jpg";
import { useEffect, useState } from "react";

const FloatingOrb = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <div 
    className={`absolute rounded-full blur-3xl animate-float ${className}`}
    style={{ animationDelay: `${delay}s` }}
  />
);

const ParticleField = () => {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-primary/30"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            animation: `float ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

const AnimatedCounter = ({ target, suffix = "" }: { target: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [target]);
  
  return <span>{count}{suffix}</span>;
};

export const HeroSection = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 bg-gradient-aurora" />
      <div className="absolute inset-0 bg-mesh opacity-60" />
      <div className="absolute inset-0 pattern-grid opacity-30" />
      
      {/* Animated Orbs */}
      <FloatingOrb className="w-[600px] h-[600px] bg-primary/15 top-0 -left-48" delay={0} />
      <FloatingOrb className="w-[500px] h-[500px] bg-accent/10 bottom-0 -right-32" delay={2} />
      <FloatingOrb className="w-[400px] h-[400px] bg-primary/10 top-1/2 left-1/3" delay={4} />
      
      {/* Mouse-following spotlight */}
      <div 
        className="absolute w-[800px] h-[800px] rounded-full pointer-events-none transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle, hsl(270 95% 65% / 0.08) 0%, transparent 70%)`,
          left: `${mousePosition.x}%`,
          top: `${mousePosition.y}%`,
          transform: 'translate(-50%, -50%)',
        }}
      />
      
      <ParticleField />

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 opacity-20 animate-float" style={{ animationDelay: '1s' }}>
        <Code2 className="w-16 h-16 text-primary" />
      </div>
      <div className="absolute bottom-32 right-20 opacity-20 animate-float-slow">
        <Rocket className="w-12 h-12 text-accent" />
      </div>
      <div className="absolute top-1/3 right-10 opacity-20 animate-float" style={{ animationDelay: '3s' }}>
        <Star className="w-8 h-8 text-primary" />
      </div>

      <div className="container mx-auto px-4 pt-32 pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="animate-fade-up opacity-0 stagger-1">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass border border-primary/20 hover:border-primary/40 transition-all duration-500 group cursor-pointer">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
                </span>
                <span className="text-sm font-medium text-foreground/90 group-hover:text-foreground transition-colors">
                  Now accepting new adventurers
                </span>
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              </div>
            </div>

            {/* Main Heading */}
            <div className="animate-fade-up opacity-0 stagger-2">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] tracking-tight">
                <span className="block text-foreground">Begin Your</span>
                <span className="block relative">
                  <span className="text-gradient glow-text animate-gradient bg-[length:200%_auto]">
                    Adventure
                  </span>
                </span>
                <span className="block text-foreground">in Tech</span>
              </h1>
            </div>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-lg leading-relaxed animate-fade-up opacity-0 stagger-3">
              Join Numidians, where passionate minds embark on a journey to explore, 
              build, and create the future of technology together.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 animate-fade-up opacity-0 stagger-4">
              <Link to="/join">
                <Button 
                  size="lg" 
                  className="group relative overflow-hidden bg-gradient-primary hover:shadow-glow-lg transition-all duration-500 px-8 py-6 text-lg font-semibold"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Start Your Journey
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                </Button>
              </Link>
              <Link to="/calendar">
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-2 border-accent/50 hover:border-accent hover:bg-accent/10 hover:shadow-glow-accent px-8 py-6 text-lg font-semibold transition-all duration-500"
                >
                  Explore Events
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-10 pt-6 animate-fade-up opacity-0 stagger-5">
              {[
                { value: 50, suffix: "+", label: "Active Members" },
                { value: 10, suffix: "+", label: "Events Held" },
                { value: 10, suffix: "+", label: "Projects" },
              ].map((stat, index) => (
                <div key={stat.label} className="group cursor-default">
                  <p className="text-4xl md:text-5xl font-black text-gradient group-hover:scale-110 transition-transform duration-300">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Content - Code Editor */}
          <div className="relative hidden lg:block animate-fade-up opacity-0 stagger-3">
            <div className="relative">
              {/* Main Card */}
              <div className="glass-card rounded-3xl p-1 border-gradient">
                {/* Window Header */}
                <div className="flex items-center gap-3 p-5 border-b border-border/50">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500 hover:scale-125 transition-transform cursor-pointer" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500 hover:scale-125 transition-transform cursor-pointer" />
                    <div className="w-3 h-3 rounded-full bg-green-500 hover:scale-125 transition-transform cursor-pointer" />
                  </div>
                  <div className="flex gap-2 ml-4">
                    <span className="text-sm font-medium text-foreground bg-secondary/80 px-4 py-1.5 rounded-lg border border-primary/20">
                      Adventure.jsx
                    </span>
                    <span className="text-sm text-muted-foreground px-4 py-1.5 hover:text-foreground transition-colors cursor-pointer">
                      Quest.ts
                    </span>
                  </div>
                </div>

                {/* Code Content */}
                <div className="p-6 font-mono text-sm leading-relaxed">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">1</span>
                    <span className="text-primary">&lt;Adventure&gt;</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">2</span>
                    <span className="pl-6 text-accent">{"// Your journey begins here!"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">3</span>
                    <span className="pl-6 text-accent">{"// Explore. Learn. Conquer."}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-muted-foreground select-none">4</span>
                    <span className="pl-6">
                      <span className="text-purple-400">const</span>
                      <span className="text-foreground"> explorer = {"{"}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">5</span>
                    <span className="pl-12 text-foreground">
                      skills: <span className="text-primary">["code", "create", "innovate"]</span>,
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">6</span>
                    <span className="pl-12 text-foreground">
                      courage: <span className="text-accent">true</span>,
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">7</span>
                    <span className="pl-12 text-foreground">
                      ready: <span className="text-accent">true</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground select-none">8</span>
                    <span className="pl-6 text-foreground">{"};"}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-muted-foreground select-none">9</span>
                    <span className="text-primary">&lt;/Adventure&gt;</span>
                  </div>
                  
                  {/* Typing cursor */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-muted-foreground select-none">10</span>
                    <span className="w-2 h-5 bg-primary animate-pulse" />
                  </div>
                </div>
              </div>

              {/* Floating Decorations */}
              <div className="absolute -top-6 -right-6 glass p-4 rounded-2xl animate-float border border-primary/30 shadow-glow-sm">
                <Zap className="text-primary w-8 h-8" />
              </div>
              <div className="absolute -bottom-4 -left-6 glass p-4 rounded-2xl animate-float-slow border border-accent/30 shadow-glow-accent">
                <Sparkles className="text-accent w-8 h-8" />
              </div>
              <div className="absolute top-1/2 -right-10 glass p-3 rounded-xl animate-bounce-in border border-primary/20" style={{ animationDelay: '1s' }}>
                <Code2 className="text-primary w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background via-background/80 to-transparent" />
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce opacity-50">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/50 flex items-start justify-center p-2">
          <div className="w-1 h-2 rounded-full bg-muted-foreground animate-pulse" />
        </div>
      </div>
    </section>
  );
};