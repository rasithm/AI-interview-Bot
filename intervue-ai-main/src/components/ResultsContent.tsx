import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Download, 
  Trophy, 
  TrendingUp, 
  Target,
  CheckCircle,
  AlertCircle,
  Star,
  Building2,
  Lightbulb,
  Award
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { generatePDFReport, generateCertificate } from "@/utils/pdfGenerator";
import { getCompanyRecommendations, getScoreAnalysis } from "@/utils/companyRecommendations";
import { useToast } from "@/hooks/use-toast";

interface InterviewResult {
  id: string;
  session_id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  feedback_text: string;
  recommendations: string;
  created_at: string;
  interview_sessions: {
    companies: {
      name: string;
    } | null;
    position: string;
    started_at: string;
    completed_at: string;
  };
}

// Extended interface for PDF generation
interface ExtendedInterviewResult {
  id: string;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  feedback: string;
  created_at: string;
  interview_sessions: {
    company: string;
    position: string;
    duration: number;
  };
}

const ResultsContent = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<InterviewResult | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);

  useEffect(() => {
    if (user) {
      fetchResults();
    }
  }, [user]);

  const fetchResults = async () => {
    try {
      const { data, error } = await supabase
        .from('interview_results')
        .select(`
          *,
          interview_sessions (
            companies (name),
            position,
            started_at,
            completed_at
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Filter results for the current user through the session
      const { data: userSessions, error: sessionsError } = await supabase
        .from('interview_sessions')
        .select('id')
        .eq('user_id', user?.id);

      if (sessionsError) throw sessionsError;

      const userSessionIds = userSessions?.map(s => s.id) || [];
      const userResults = data?.filter(result => 
        userSessionIds.includes(result.session_id)
      ) || [];

      setResults(userResults);
      if (userResults.length > 0) {
        setSelectedResult(userResults[0]); // Show most recent result
      }
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading your results...</p>
      </div>
    );
  }

  if (!selectedResult) {
    return (
      <div className="text-center py-16">
        <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">No Results Yet</h2>
        <p className="text-muted-foreground mb-6">Complete your first interview to see your results here.</p>
        <Button 
          onClick={() => window.location.href = '/interview'}
          className="bg-primary-gradient hover:opacity-90 text-white"
        >
          Start Your First Interview
        </Button>
      </div>
    );
  }

  const interviewResults = {
    company: selectedResult.interview_sessions.companies?.name || 'Unknown Company',
    position: selectedResult.interview_sessions.position || 'Software Engineer',
    overallScore: selectedResult.overall_score,
    date: new Date(selectedResult.created_at).toLocaleDateString(),
    duration: selectedResult.interview_sessions.started_at && selectedResult.interview_sessions.completed_at
      ? `${Math.round((new Date(selectedResult.interview_sessions.completed_at).getTime() - 
          new Date(selectedResult.interview_sessions.started_at).getTime()) / (1000 * 60))} minutes`
      : '45 minutes'
  };

  const skillScores = [
    { 
      skill: "Problem Solving", 
      score: selectedResult.problem_solving_score, 
      feedback: "Excellent approach to breaking down complex problems" 
    },
    { 
      skill: "Technical Skills", 
      score: selectedResult.technical_score, 
      feedback: "Clean code with good optimization techniques" 
    },
    { 
      skill: "Communication", 
      score: selectedResult.communication_score, 
      feedback: "Clear explanations, could improve on technical terminology" 
    },
    { 
      skill: "Overall Performance", 
      score: selectedResult.overall_score, 
      feedback: selectedResult.feedback_text || "Strong performance overall" 
    }
  ];

  // Get dynamic company recommendations based on score
  const recommendedCompanies = getCompanyRecommendations(selectedResult.overall_score).map(company => ({
    name: company.name,
    match: Math.max(60, selectedResult.overall_score + Math.floor(Math.random() * 10) - 5), // Dynamic match based on score
    logo: company.logo,
    reason: company.matchReason
  }));

  const scoreAnalysis = getScoreAnalysis(selectedResult.overall_score);

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const extendedResult: ExtendedInterviewResult = {
        id: selectedResult.id,
        overall_score: selectedResult.overall_score,
        technical_score: selectedResult.technical_score,
        communication_score: selectedResult.communication_score,
        problem_solving_score: selectedResult.problem_solving_score,
        feedback: selectedResult.feedback_text || "No detailed feedback available",
        created_at: selectedResult.created_at,
        interview_sessions: {
          company: interviewResults.company,
          position: interviewResults.position,
          duration: parseInt(interviewResults.duration.split(' ')[0]) || 45
        }
      };
      
      await generatePDFReport(extendedResult);
      toast({
        title: "PDF Generated Successfully",
        description: "Your interview report has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Error Generating PDF",
        description: "There was an issue creating your report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDownloadCertificate = async () => {
    setIsGeneratingCertificate(true);
    try {
      const extendedResult: ExtendedInterviewResult = {
        id: selectedResult.id,
        overall_score: selectedResult.overall_score,
        technical_score: selectedResult.technical_score,
        communication_score: selectedResult.communication_score,
        problem_solving_score: selectedResult.problem_solving_score,
        feedback: selectedResult.feedback_text || "No detailed feedback available",
        created_at: selectedResult.created_at,
        interview_sessions: {
          company: interviewResults.company,
          position: interviewResults.position,
          duration: parseInt(interviewResults.duration.split(' ')[0]) || 45
        }
      };
      
      await generateCertificate(extendedResult);
      toast({
        title: "Certificate Generated Successfully",
        description: "Your interview certificate has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Error Generating Certificate",
        description: "There was an issue creating your certificate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingCertificate(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-400";
    if (score >= 75) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return { text: "Excellent", color: "bg-green-500" };
    if (score >= 75) return { text: "Good", color: "bg-yellow-500" };
    return { text: "Needs Improvement", color: "bg-red-500" };
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-orbitron text-4xl font-bold mb-4">
          Interview Results
        </h1>
        <p className="text-xl text-muted-foreground">
          Detailed analysis of your {interviewResults.company} interview performance
        </p>
      </div>

      {/* Overall Score Card */}
      <Card className="glass-card border-white/10 bg-transparent">
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start mb-4">
                <Trophy className="w-8 h-8 text-yellow-400 mr-3" />
                <span className="text-2xl font-bold text-foreground">Overall Score</span>
              </div>
              <div className="flex items-center justify-center md:justify-start space-x-4">
                <span className={`text-6xl font-bold ${getScoreColor(interviewResults.overallScore)}`}>
                  {interviewResults.overallScore}%
                </span>
                <Badge className={`${getScoreBadge(interviewResults.overallScore).color} text-white`}>
                  {getScoreBadge(interviewResults.overallScore).text}
                </Badge>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Company:</span>
                <span className="text-foreground font-semibold">{interviewResults.company}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Position:</span>
                <span className="text-foreground font-semibold">{interviewResults.position}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span className="text-foreground font-semibold">{interviewResults.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration:</span>
                <span className="text-foreground font-semibold">{interviewResults.duration}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Detailed Scores */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card border-white/10 bg-transparent">
            <CardHeader>
              <CardTitle className="font-orbitron text-xl text-foreground flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                Skill Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {skillScores.map((skill, index) => (
                <div key={index} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{skill.skill}</span>
                    <span className={`font-bold ${getScoreColor(skill.score)}`}>
                      {skill.score}%
                    </span>
                  </div>
                  <Progress value={skill.score} className="h-2" />
                  <div className="flex items-start space-x-2">
                    {skill.score >= 85 ? (
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    )}
                    <p className="text-sm text-muted-foreground">{skill.feedback}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Download Section */}
          <Card className="glass-card border-white/10 bg-transparent">
            <CardHeader>
              <CardTitle className="font-orbitron text-xl text-foreground flex items-center">
                <Download className="w-5 h-5 mr-2 text-primary" />
                Download Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                {scoreAnalysis}
              </p>
              <div className="space-y-3">
                <Button 
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                  className="w-full bg-primary-gradient hover:opacity-90 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isGeneratingPDF ? "Generating PDF..." : "Download Detailed PDF Report"}
                </Button>
                <Button 
                  onClick={handleDownloadCertificate}
                  disabled={isGeneratingCertificate}
                  variant="outline" 
                  className="w-full glass border-white/20 hover:border-white/40"
                >
                  <Award className="w-4 h-4 mr-2" />
                  {isGeneratingCertificate ? "Generating..." : "Download Certificate"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Career Recommendations */}
        <div className="space-y-6">
          <Card className="glass-card border-white/10 bg-transparent">
            <CardHeader>
              <CardTitle className="font-orbitron text-lg text-foreground flex items-center">
                <Target className="w-5 h-5 mr-2 text-primary" />
                Recommended Companies
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendedCompanies.map((company, index) => (
                <div key={index} className="glass rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-gradient rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">{company.logo}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{company.name}</p>
                        <div className="flex items-center space-x-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs text-muted-foreground">{company.match}% match</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{company.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="glass-card border-white/10 bg-transparent">
            <CardHeader>
              <CardTitle className="font-orbitron text-lg text-foreground flex items-center">
                <Lightbulb className="w-5 h-5 mr-2 text-primary" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start glass border-white/20 hover:border-white/40">
                <Building2 className="w-4 h-4 mr-2" />
                Schedule Follow-up
              </Button>
              <Button variant="outline" className="w-full justify-start glass border-white/20 hover:border-white/40">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Improvement Plan
              </Button>
              <Button variant="outline" className="w-full justify-start glass border-white/20 hover:border-white/40">
                <Trophy className="w-4 h-4 mr-2" />
                Practice Similar Questions
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ResultsContent;