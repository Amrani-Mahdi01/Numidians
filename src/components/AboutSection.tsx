import { Target, Users, Lightbulb, Rocket, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const features = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "Empowering students with cutting-edge tech skills through hands-on workshops, competitions, and collaborative projects.",
    gradient: "from-primary to-purple-500",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "A vibrant community of passionate learners and builders who support each other's growth and success.",
    gradient: "from-accent to-cyan-400",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "We foster creative thinking and provide resources to turn innovative ideas into real-world solutions.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: Rocket,
    title: "Growth",
    description:
      "From beginners to experts, everyone has the opportunity to learn, lead, and make an impact.",
    gradient: "from-pink-500 to-rose-500",
  },
];

const FeatureCard = ({ feature, index }: { feature: typeof features[0]; index: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group relative glass-card rounded-3xl p-8 cursor-pointer overflow-hidden ${
        isVisible ? 'animate-fade-up opacity-100' : 'opacity-0'
      }`}
      style={{ animationDelay: `${index * 150}ms` }}
    >
      {/* Hover gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500" 
           style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }} />
      
      {/* Icon */}
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg`}>
        <feature.icon className="text-white" size={32} />
      </div>
      
      {/* Content */}
      <h3 className="text-2xl font-bold text-foreground mb-3 group-hover:text-gradient transition-all duration-300">
        {feature.title}
      </h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        {feature.description}
      </p>
      
      {/* Arrow */}
      <div className="flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
        <span className="text-sm font-semibold">Learn more</span>
        <ArrowUpRight className="w-4 h-4" />
      </div>
      
      {/* Border glow effect */}
      <div className="absolute inset-0 rounded-3xl border border-primary/0 group-hover:border-primary/30 transition-all duration-500" />
    </div>
  );
};

const AnimatedStat = ({ value, label }: { value: string; label: string }) => {
  const [isVisible, setIsVisible] = useState(false);
  const statRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.5 }
    );

    if (statRef.current) {
      observer.observe(statRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={statRef}
      className={`text-center group cursor-default ${isVisible ? 'animate-scale-in' : 'opacity-0'}`}
    >
      <p className="text-4xl md:text-5xl font-black text-gradient group-hover:scale-110 transition-transform duration-300 mb-2">
        {value}
      </p>
      <p className="text-muted-foreground font-medium">{label}</p>
    </div>
  );
};

export const AboutSection = () => {
  return (
    <section id="about" className="py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 bg-mesh opacity-40" />
      <div className="absolute inset-0 pattern-dots" />
      
      {/* Decorative orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass border border-primary/20 mb-6 animate-fade-up">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-semibold text-foreground/90">About Us</span>
          </div>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-black text-foreground mb-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
            Who We <span className="text-gradient glow-text">Are</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: '200ms' }}>
            Numidians is more than a club—it's a movement. We bring together tech 
            enthusiasts to explore, create, and innovate in the digital world.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>

        {/* Statistics Bar */}
        <div className="glass-card rounded-3xl p-10 grid grid-cols-2 md:grid-cols-4 gap-8 relative overflow-hidden">
          {/* Animated border */}
          <div className="absolute inset-0 rounded-3xl animate-border-glow border-2 border-transparent" />
          
          {[
            { value: "2025", label: "Founded" },
            { value: "50+", label: "Members" },
            { value: "10+", label: "Events" },
            { value: "100%", label: "Passion" },
          ].map((stat, index) => (
            <AnimatedStat key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>
      </div>
    </section>
  );
};