import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

export const CTASection = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-primary opacity-10" />
      <div className="absolute inset-0 topography-pattern opacity-30" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-primary/20 blur-3xl rounded-full" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="glass rounded-3xl p-12 md:p-16 text-center card-shadow border-primary/20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 text-primary text-sm font-semibold mb-6">
            <Sparkles size={16} />
            Ready to Start?
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Join the <span className="text-gradient">Numidians</span> Community
          </h2>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Become part of a thriving community of tech enthusiasts. Learn new skills, 
            build amazing projects, and grow your network.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/join">
              <Button variant="hero" size="xl" className="group">
                Apply Now
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="mailto:numidians@club.com">
              <Button variant="outline" size="xl">
                Contact Us
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
