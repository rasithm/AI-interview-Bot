import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  Calendar, 
  Award, 
  Clock,
  Play,
  FileText,
  Users,
  Target
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface InterviewSession {
  id: string;
  companies: {
    name: string;
  } | null;
  position: string;
  status: string;
  created_at: string;
  interview_results: Array<{
    overall_score: number;
  }>;
}

const DashboardContent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentInterviews, setRecentInterviews] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalInterviews: 0,
    averageScore: 0,
    companiesCount: 0,
    studyTime: 0
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch recent interviews with results
      const { data: interviews, error: interviewsError } = await supabase
        .from('interview_sessions')
        .select(`
          *,
          companies (name),
          interview_results (overall_score)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (interviewsError) throw interviewsError;

      setRecentInterviews(interviews || []);

      // Calculate stats
      const totalInterviews = interviews?.length || 0;
      const scoresWithResults = interviews?.filter(i => i.interview_results.length > 0) || [];
      const averageScore = scoresWithResults.length > 0 
        ? Math.round(scoresWithResults.reduce((sum, interview) => 
            sum + (interview.interview_results[0]?.overall_score || 0), 0) / scoresWithResults.length)
        : 0;

      // Get unique companies count
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id');

      if (companiesError) throw companiesError;

      setStats({
        totalInterviews,
        averageScore,
        companiesCount: companiesData?.length || 0,
        studyTime: Math.floor(totalInterviews * 1.5) // Estimate 1.5 hours per interview
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    { title: "Total Interviews", value: stats.totalInterviews.toString(), icon: FileText, change: `+${Math.floor(stats.totalInterviews * 0.2)}` },
    { title: "Average Score", value: `${stats.averageScore}%`, icon: Award, change: "+5%" },
    { title: "Companies", value: stats.companiesCount.toString(), icon: Users, change: "+2" },
    { title: "Study Time", value: `${stats.studyTime}h`, icon: Clock, change: "+8h" },
  ];

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-orbitron text-3xl font-bold text-foreground mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-muted-foreground">
            Ready to ace your next interview? Let's continue your journey.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="glass-card border-white/10 bg-transparent">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs text-green-400">{stat.change}</p>
                    </div>
                    <div className="w-12 h-12 bg-primary-gradient rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Interviews */}
          <div className="lg:col-span-2">
            <Card className="glass-card border-white/10 bg-transparent">
              <CardHeader>
                <CardTitle className="font-orbitron text-xl text-foreground flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                  Recent Interviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Loading interviews...</p>
                  </div>
                ) : recentInterviews.length > 0 ? (
                  <div className="space-y-4">
                    {recentInterviews.map((interview) => (
                      <div key={interview.id} className="glass rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-foreground">
                              {interview.companies?.name || 'Unknown Company'}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {interview.position || 'Software Engineer'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-foreground">
                              {interview.interview_results[0]?.overall_score || 0}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(interview.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Progress value={interview.interview_results[0]?.overall_score || 0} className="h-2" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No interviews yet</p>
                    <Button 
                      onClick={() => navigate('/interview')}
                      className="bg-primary-gradient hover:opacity-90 text-white"
                    >
                      Start Your First Interview
                    </Button>
                  </div>
                )}
                
                {recentInterviews.length > 0 && (
                  <Button 
                    onClick={() => navigate('/results')}
                    className="w-full mt-6 bg-transparent border border-white/20 hover:border-white/40 hover:bg-white/5"
                  >
                    View All Interviews
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <Card className="glass-card border-white/10 bg-transparent">
              <CardHeader>
                <CardTitle className="font-orbitron text-xl text-foreground flex items-center">
                  <Target className="w-5 h-5 mr-2 text-primary" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => navigate('/interview')}
                  className="w-full bg-primary-gradient hover:opacity-90 text-white"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start New Interview
                </Button>
                <Button 
                  onClick={() => navigate('/results')}
                  variant="outline" 
                  className="w-full glass border-white/20 hover:border-white/40"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Results
                </Button>
                <Button 
                  onClick={() => navigate('/companies')}
                  variant="outline" 
                  className="w-full glass border-white/20 hover:border-white/40"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Browse Companies
                </Button>
              </CardContent>
            </Card>

            {/* Progress Card */}
            <Card className="glass-card border-white/10 bg-transparent">
              <CardHeader>
                <CardTitle className="font-orbitron text-lg text-foreground">Weekly Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Interviews Completed</span>
                    <span className="text-foreground">{stats.totalInterviews}/5</span>
                  </div>
                  <Progress value={Math.min((stats.totalInterviews / 5) * 100, 100)} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {Math.max(0, 5 - stats.totalInterviews)} more interviews to reach your weekly goal!
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;