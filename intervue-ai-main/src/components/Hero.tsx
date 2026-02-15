import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, Code, Users } from "lucide-react";

const Hero = () => {
  return (
    <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="text-center max-w-5xl mx-auto">
          {/* Hero Badge */}
          <div className="inline-flex items-center glass rounded-full px-6 py-2 mb-8 animate-float">
            <Bot className="w-4 h-4 mr-2 text-primary" />
            <span className="text-sm font-medium">AI-Powered Interview Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-orbitron text-5xl md:text-7xl font-bold mb-8 leading-tight">
            Welcome to the{" "}
            <span className="bg-hero-gradient bg-clip-text text-transparent animate-gradient">
              Future of Interviews
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed">
            AI-powered interviews with real-time coding, instant feedback, and personalized career recommendations.
            Practice with industry leaders and land your dream job.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              asChild 
              size="lg" 
              className="bg-primary-gradient hover:opacity-90 text-white font-semibold px-8 py-6 text-lg glow-primary hover:glow-primary transition-all duration-300"
            >
              <Link to="/companies" className="flex items-center">
                Explore Companies
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            
            <Button 
              asChild 
              variant="outline" 
              size="lg"
              className="glass-card border-white/20 hover:border-white/40 text-foreground font-semibold px-8 py-6 text-lg"
            >
              <Link to="/auth" className="flex items-center">
                Candidate Login
                <Users className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="glass-card text-center">
              <div className="w-12 h-12 bg-primary-gradient rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-orbitron font-semibold text-lg mb-2">AI Avatars</h3>
              <p className="text-muted-foreground text-sm">Interactive AI interviewers from top tech companies</p>
            </div>

            <div className="glass-card text-center">
              <div className="w-12 h-12 bg-secondary-gradient rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-orbitron font-semibold text-lg mb-2">Real-time Coding</h3>
              <p className="text-muted-foreground text-sm">Live coding challenges with instant feedback</p>
            </div>

            <div className="glass-card text-center">
              <div className="w-12 h-12 bg-hero-gradient rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-orbitron font-semibold text-lg mb-2">Career Guidance</h3>
              <p className="text-muted-foreground text-sm">Personalized recommendations for your career path</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;