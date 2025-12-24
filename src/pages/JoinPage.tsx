import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, CheckCircle } from "lucide-react";
import numidiansLogo from "@/assets/numidians-logo.jpg";
import { useToast } from "@/hooks/use-toast";

const JoinPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    university: "",
    field: "",
    year: "",
    skills: "",
    motivation: "",
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send to backend
    setIsSubmitted(true);
    toast({
      title: "Application Submitted!",
      description: "We'll review your application and get back to you soon.",
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="glass rounded-2xl p-12 text-center max-w-md card-shadow animate-fade-in">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-primary flex items-center justify-center mb-6">
            <CheckCircle className="text-primary-foreground" size={40} />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Application Received!
          </h2>
          <p className="text-muted-foreground mb-8">
            Thank you for applying to join Numidians. We'll review your application
            and contact you within 3-5 business days.
          </p>
          <Link to="/">
            <Button variant="hero">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background */}
      <div className="absolute inset-0 topography-pattern opacity-20" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Back Link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft size={20} />
          Back to Home
        </Link>

        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-primary/30">
                <img
                  src={numidiansLogo}
                  alt="Numidians Logo"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Join <span className="text-gradient">Numidians</span>
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Fill out the form below to apply for membership. We welcome all
              passionate tech enthusiasts!
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 md:p-12 card-shadow">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="bg-secondary/50 border-border"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="bg-secondary/50 border-border"
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+213 XXX XXX XXX"
                  value={formData.phone}
                  onChange={handleChange}
                  className="bg-secondary/50 border-border"
                />
              </div>

              {/* University */}
              <div className="space-y-2">
                <Label htmlFor="university">University / Institution *</Label>
                <Input
                  id="university"
                  name="university"
                  placeholder="Your university name"
                  value={formData.university}
                  onChange={handleChange}
                  required
                  className="bg-secondary/50 border-border"
                />
              </div>

              {/* Field of Study */}
              <div className="space-y-2">
                <Label htmlFor="field">Field of Study *</Label>
                <Input
                  id="field"
                  name="field"
                  placeholder="e.g., Computer Science"
                  value={formData.field}
                  onChange={handleChange}
                  required
                  className="bg-secondary/50 border-border"
                />
              </div>

              {/* Year */}
              <div className="space-y-2">
                <Label htmlFor="year">Year of Study *</Label>
                <select
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  className="w-full h-10 px-3 rounded-lg bg-secondary/50 border border-border text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                >
                  <option value="">Select year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="5">5th Year</option>
                  <option value="graduate">Graduate</option>
                </select>
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="skills">Technical Skills</Label>
              <Input
                id="skills"
                name="skills"
                placeholder="e.g., Python, React, Unity, Cybersecurity..."
                value={formData.skills}
                onChange={handleChange}
                className="bg-secondary/50 border-border"
              />
            </div>

            {/* Motivation */}
            <div className="space-y-2 mt-6">
              <Label htmlFor="motivation">Why do you want to join Numidians? *</Label>
              <Textarea
                id="motivation"
                name="motivation"
                placeholder="Tell us about your interests, goals, and what you hope to gain from joining..."
                value={formData.motivation}
                onChange={handleChange}
                required
                rows={5}
                className="bg-secondary/50 border-border resize-none"
              />
            </div>

            {/* Submit */}
            <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
              <Button type="submit" variant="hero" size="xl" className="w-full sm:w-auto group">
                Submit Application
                <Send className="group-hover:translate-x-1 transition-transform" />
              </Button>
              <p className="text-sm text-muted-foreground">
                * Required fields
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinPage;
