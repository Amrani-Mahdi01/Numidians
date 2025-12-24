import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, ChevronLeft, CheckCircle, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import numidiansLogo from "@/assets/numidians-logo.jpg";

interface FormData {
  phone: string;
  university: string;
  field_of_study: string;
  year_of_study: string;
  skills: string;
  bio: string;
}

const OnboardingPage = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [formData, setFormData] = useState<FormData>({
    phone: "",
    university: "",
    field_of_study: "",
    year_of_study: "",
    skills: "",
    bio: "",
  });
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    checkExistingProfile();
  }, [user, navigate]);

  const checkExistingProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // If profile has skills or bio filled in, consider onboarding complete
    if (data && (data.skills || data.bio)) {
      navigate("/dashboard");
      return;
    }

    // Pre-fill existing data if any
    if (data) {
      setFormData({
        phone: data.phone || "",
        university: data.university || "",
        field_of_study: data.field_of_study || "",
        year_of_study: data.year_of_study || "",
        skills: data.skills || "",
        bio: data.bio || "",
      });
    }

    setCheckingProfile(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          phone: formData.phone || null,
          university: formData.university || null,
          field_of_study: formData.field_of_study || null,
          year_of_study: formData.year_of_study || null,
          skills: formData.skills || null,
          bio: formData.bio || null,
        })
        .eq("user_id", user.id);

      if (error) throw error;

      toast({
        title: "Profile Complete!",
        description: "Welcome to Numidians! Your profile has been saved.",
      });
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (checkingProfile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center py-12">
      {/* Background */}
      <div className="absolute inset-0 topography-pattern opacity-20" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10 max-w-2xl">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden ring-4 ring-primary/30">
              <img src={numidiansLogo} alt="Numidians Logo" className="w-full h-full object-cover" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Complete Your Profile</h1>
          <p className="text-muted-foreground">
            Tell us more about yourself so we can match you with the right group
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="glass card-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {step === 1 && "Personal Information"}
              {step === 2 && "Education Details"}
              {step === 3 && "Skills & Interests"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Basic contact information"}
              {step === 2 && "Tell us about your academic background"}
              {step === 3 && "Share your skills and what you're looking for"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-4">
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
              </div>
            )}

            {/* Step 2: Education */}
            {step === 2 && (
              <div className="space-y-4">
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

                <div className="space-y-2">
                  <Label htmlFor="field_of_study">Field of Study *</Label>
                  <Input
                    id="field_of_study"
                    name="field_of_study"
                    placeholder="e.g., Computer Science"
                    value={formData.field_of_study}
                    onChange={handleChange}
                    required
                    className="bg-secondary/50 border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year_of_study">Year of Study *</Label>
                  <select
                    id="year_of_study"
                    name="year_of_study"
                    value={formData.year_of_study}
                    onChange={handleChange}
                    required
                    className="w-full h-10 px-3 rounded-lg bg-secondary/50 border border-border text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
                  >
                    <option value="">Select year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="5th Year">5th Year</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Professional">Professional</option>
                  </select>
                </div>
              </div>
            )}

            {/* Step 3: Skills & Bio */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="skills">Your Skills *</Label>
                  <Input
                    id="skills"
                    name="skills"
                    placeholder="e.g., Python, React, UI/UX Design, Project Management..."
                    value={formData.skills}
                    onChange={handleChange}
                    required
                    className="bg-secondary/50 border-border"
                  />
                  <p className="text-xs text-muted-foreground">Separate skills with commas</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Tell us about yourself *</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    placeholder="What are your interests? What do you hope to achieve at Numidians? What projects have you worked on?"
                    value={formData.bio}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="bg-secondary/50 border-border resize-none"
                  />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={step === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>

              {step < totalSteps ? (
                <Button onClick={handleNext}>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? (
                    "Saving..."
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Complete Profile
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Skip Option */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip for now (you can complete this later)
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
