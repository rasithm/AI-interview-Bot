import { CheckCircle, Code, Download, Users, Zap, Target } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Instant AI Feedback",
      description: "Get real-time analysis of your interview performance with detailed insights and improvement suggestions."
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Live Coding Environment",
      description: "Practice coding challenges in a realistic environment with syntax highlighting and debugging tools."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Company-Specific Training",
      description: "Prepare for interviews at Google, Microsoft, Amazon and other top tech companies with tailored questions."
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Skill Assessment",
      description: "Comprehensive evaluation of technical and soft skills with personalized learning paths."
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: "Performance Reports",
      description: "Download detailed PDF reports to track your progress and share with potential employers."
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: "Career Recommendations",
      description: "AI-powered career guidance based on your skills, interests, and interview performance."
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-orbitron text-4xl md:text-5xl font-bold mb-6">
            Powerful Features for{" "}
            <span className="bg-primary-gradient bg-clip-text text-transparent">
              Interview Success
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our AI-powered platform provides everything you need to ace your next technical interview
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="glass-card group hover:scale-105 transition-all duration-300"
            >
              <div className="text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="font-orbitron font-semibold text-xl mb-3 text-foreground">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;