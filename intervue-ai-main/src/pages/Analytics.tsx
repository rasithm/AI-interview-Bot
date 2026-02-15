import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown,
  Award, 
  Target,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Calendar
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell, Pie } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalInterviews: 0,
    averageScore: 0,
    improvementRate: 0,
    strongestSkill: "Problem Solving",
    weakestSkill: "Communication",
    timeSpent: 0
  });

  // Sample data for charts
  const performanceData = [
    { date: "Jan", score: 65 },
    { date: "Feb", score: 72 },
    { date: "Mar", score: 68 },
    { date: "Apr", score: 78 },
    { date: "May", score: 82 },
    { date: "Jun", score: 85 },
  ];

  const skillsData = [
    { skill: "Technical", score: 85, sessions: 12 },
    { skill: "Problem Solving", score: 78, sessions: 15 },
    { skill: "Communication", score: 72, sessions: 10 },
    { skill: "System Design", score: 68, sessions: 8 },
  ];

  const companyData = [
    { name: "Google", interviews: 5, avgScore: 82, color: "#4285F4" },
    { name: "Meta", interviews: 3, avgScore: 78, color: "#1877F2" },
    { name: "Amazon", interviews: 4, avgScore: 75, color: "#FF9900" },
    { name: "Microsoft", interviews: 2, avgScore: 88, color: "#00BCF2" },
  ];

  const difficultyData = [
    { name: "Easy", value: 30, color: "#22C55E" },
    { name: "Medium", value: 50, color: "#F59E0B" },
    { name: "Hard", value: 20, color: "#EF4444" },
  ];

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    try {
      // Fetch interview sessions with results
      const { data: sessions, error } = await supabase
        .from('interview_sessions')
        .select(`
          *,
          companies (name),
          interview_results (
            overall_score,
            technical_score,
            communication_score,
            problem_solving_score
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate analytics
      const totalInterviews = sessions?.length || 0;
      const completedSessions = sessions?.filter(s => s.interview_results.length > 0) || [];
      
      const averageScore = completedSessions.length > 0 
        ? Math.round(completedSessions.reduce((sum, session) => 
            sum + (session.interview_results[0]?.overall_score || 0), 0) / completedSessions.length)
        : 0;

      // Calculate improvement rate (last 3 vs first 3 sessions)
      let improvementRate = 0;
      if (completedSessions.length >= 6) {
        const recent = completedSessions.slice(0, 3);
        const initial = completedSessions.slice(-3);
        const recentAvg = recent.reduce((sum, s) => sum + (s.interview_results[0]?.overall_score || 0), 0) / 3;
        const initialAvg = initial.reduce((sum, s) => sum + (s.interview_results[0]?.overall_score || 0), 0) / 3;
        improvementRate = Math.round(((recentAvg - initialAvg) / initialAvg) * 100);
      }

      setAnalytics({
        totalInterviews,
        averageScore,
        improvementRate,
        strongestSkill: "Technical",
        weakestSkill: "Communication",
        timeSpent: Math.floor(totalInterviews * 1.5) // Estimate 1.5 hours per interview
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Interviews",
      value: analytics.totalInterviews,
      icon: Target,
      change: "+12%",
      positive: true
    },
    {
      title: "Average Score",
      value: `${analytics.averageScore}%`,
      icon: Award,
      change: `${analytics.improvementRate > 0 ? '+' : ''}${analytics.improvementRate}%`,
      positive: analytics.improvementRate >= 0
    },
    {
      title: "Study Time",
      value: `${analytics.timeSpent}h`,
      icon: Clock,
      change: "+8h",
      positive: true
    },
    {
      title: "Improvement",
      value: analytics.improvementRate >= 0 ? "Improving" : "Declining",
      icon: analytics.improvementRate >= 0 ? TrendingUp : TrendingDown,
      change: `${Math.abs(analytics.improvementRate)}%`,
      positive: analytics.improvementRate >= 0
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="mb-8">
          <h1 className="font-orbitron text-3xl font-bold text-foreground mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your interview performance and identify areas for improvement
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="glass-card border-white/10">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      <p className={`text-xs ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
                        {stat.change}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      stat.positive ? 'bg-primary-gradient' : 'bg-red-500/20'
                    }`}>
                      <Icon className={`w-6 h-6 ${stat.positive ? 'text-white' : 'text-red-400'}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Tabs defaultValue="performance" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 glass-card">
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Skills
            </TabsTrigger>
            <TabsTrigger value="companies" className="flex items-center gap-2">
              <PieChart className="w-4 h-4" />
              Companies
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="performance">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Score Progression</CardTitle>
                  <CardDescription>Your interview scores over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px'
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#8B5CF6" 
                        strokeWidth={3}
                        dot={{ fill: '#8B5CF6', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Difficulty Distribution</CardTitle>
                  <CardDescription>Questions attempted by difficulty</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={difficultyData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {difficultyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="skills">
            <Card className="glass-card border-white/10">
              <CardHeader>
                <CardTitle className="text-foreground">Skills Breakdown</CardTitle>
                <CardDescription>Performance across different skill areas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {skillsData.map((skill, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-foreground">{skill.skill}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="glass">
                            {skill.sessions} sessions
                          </Badge>
                          <span className="text-sm font-bold text-foreground">{skill.score}%</span>
                        </div>
                      </div>
                      <Progress value={skill.score} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="companies">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Company Performance</CardTitle>
                  <CardDescription>Your scores across different companies</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={companyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px'
                        }} 
                      />
                      <Bar dataKey="avgScore" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Interview Distribution</CardTitle>
                  <CardDescription>Number of interviews per company</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {companyData.map((company, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: company.color }}
                        />
                        <span className="font-medium text-foreground">{company.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground">{company.interviews}</p>
                        <p className="text-xs text-muted-foreground">interviews</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Strengths & Weaknesses</CardTitle>
                  <CardDescription>Areas where you excel and need improvement</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-green-400 mb-3">Strengths</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-foreground">Technical Knowledge</span>
                        <Badge className="bg-green-500/20 text-green-400">Strong</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-foreground">Problem Solving</span>
                        <Badge className="bg-green-500/20 text-green-400">Good</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-orange-400 mb-3">Areas for Improvement</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-foreground">Communication</span>
                        <Badge className="bg-orange-500/20 text-orange-400">Improve</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 glass rounded-lg">
                        <span className="text-foreground">System Design</span>
                        <Badge className="bg-red-500/20 text-red-400">Focus</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-white/10">
                <CardHeader>
                  <CardTitle className="text-foreground">Recommendations</CardTitle>
                  <CardDescription>Personalized tips to improve your performance</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 glass rounded-lg border-l-4 border-primary">
                    <h5 className="font-semibold text-foreground mb-2">Practice System Design</h5>
                    <p className="text-sm text-muted-foreground">
                      Your system design scores are below average. Focus on scalability concepts.
                    </p>
                  </div>
                  
                  <div className="p-4 glass rounded-lg border-l-4 border-green-500">
                    <h5 className="font-semibold text-foreground mb-2">Maintain Technical Strength</h5>
                    <p className="text-sm text-muted-foreground">
                      Great job on technical questions! Keep practicing algorithms.
                    </p>
                  </div>
                  
                  <div className="p-4 glass rounded-lg border-l-4 border-orange-500">
                    <h5 className="font-semibold text-foreground mb-2">Improve Communication</h5>
                    <p className="text-sm text-muted-foreground">
                      Work on explaining your thought process more clearly during interviews.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Analytics;