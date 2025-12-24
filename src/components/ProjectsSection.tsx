import { Code2, Gamepad2, Shield, Brain, Globe, Cpu } from "lucide-react";

const projects = [
  {
    icon: Shield,
    title: "SecureNet",
    description: "A cybersecurity awareness platform built for students to learn about digital safety.",
    tags: ["Cybersecurity", "Web App"],
  },
  {
    icon: Gamepad2,
    title: "AlgeriaQuest",
    description: "An educational game showcasing Algerian history and culture through interactive gameplay.",
    tags: ["Game Dev", "Unity"],
  },
  {
    icon: Brain,
    title: "StudyBot AI",
    description: "An AI-powered study assistant that helps students prepare for exams efficiently.",
    tags: ["AI/ML", "Python"],
  },
  {
    icon: Globe,
    title: "EventHub",
    description: "A platform for organizing and managing university tech events and workshops.",
    tags: ["Web App", "React"],
  },
  {
    icon: Cpu,
    title: "IoT Smart Lab",
    description: "Smart laboratory monitoring system using IoT sensors and real-time data analytics.",
    tags: ["IoT", "Hardware"],
  },
  {
    icon: Code2,
    title: "CodeReview",
    description: "Peer code review platform designed for collaborative learning and mentorship.",
    tags: ["EdTech", "Full Stack"],
  },
];

export const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 topography-pattern opacity-20" />
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-primary/5 blur-3xl rounded-full" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-secondary/50 border border-border text-primary text-sm font-semibold mb-4">
            Our Work
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Featured <span className="text-gradient">Projects</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore the innovative solutions created by our talented members. 
            Each project represents our commitment to learning and building.
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <div
              key={project.title}
              className="group glass rounded-2xl p-6 card-shadow hover:border-primary/50 transition-all duration-300 cursor-pointer"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-gradient-primary transition-all duration-300">
                  <project.icon className="text-primary group-hover:text-primary-foreground" size={24} />
                </div>
                <div className="flex gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs rounded-md bg-secondary text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                {project.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {project.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
