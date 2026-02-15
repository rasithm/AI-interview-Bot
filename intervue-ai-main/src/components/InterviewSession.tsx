import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Square, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff,
  MessageSquare,
  Clock,
  User
} from "lucide-react";
import CodeEditor from "./CodeEditor";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

const InterviewSession = () => {
  const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";


  const [isInterviewActive, setIsInterviewActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [timeElapsed, setTimeElapsed] = useState("00:00");
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [messages, setMessages] = useState([
    { sender: "AI", text: "Hi! I'm Sarah, your AI interviewer. Ready to start your technical interview?" }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [companies, setCompanies] = useState<any[]>([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .limit(1);
      
      if (error) throw error;
      setCompanies(data || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };
  
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const company = location.state?.company;

  const sampleCode = `function twoSum(nums, target) {
    // Write your solution here
    
}`;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isInterviewActive && startTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        const minutes = Math.floor(diff / 60);
        const seconds = diff % 60;
        setTimeElapsed(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isInterviewActive, startTime]);

  const userId = user?.id;
  const startInterview = async () => {
    console.log("startInterview clicked — userId:", userId, "companyId:", company?.id);
    // optimistic show so user sees the input immediately (you can remove if you don't want)
    setIsInterviewActive(true);

    try {
      const response = await fetch(`${API_BASE}/interview/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId ?? null,
          company_id: company?.id ?? null,
          position: "Software Engineer",
        }),
      });

      // Log raw response for debugging
      const rawText = await response.text();
      console.log("start response status:", response.status, "body:", rawText);

      if (!response.ok) {
        // show error details in console/toast
        throw new Error(`Start failed: ${response.status} - ${rawText}`);
      }

      const data = JSON.parse(rawText);
      console.log("start response json:", data);

      setCurrentSession({ id: data.session_id });
      setStartTime(new Date());

      // push first AI message (your backend also may return the first message)
      setMessages([{ sender: "AI", text: "Great! Let's start your interview. Tell me about yourself." }]);

      toast({ title: "Interview Started", description: "Good luck! Answer naturally." });
    } catch (err: any) {
      console.error("Error starting interview:", err);
      toast({
        title: "Error",
        description: err?.message || "Failed to start interview. See console & server logs.",
        variant: "destructive",
      });
      // optional: if you prefer to hide the input when start fails, uncomment:
      // setIsInterviewActive(false);
    }
  };



  const endInterview = async () => {
    if (!currentSession) return;

    try {
      const response = await fetch(`${API_BASE}/interview/end`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: currentSession.id,
          overall_score: Math.floor(Math.random() * 30) + 70,
          feedback: "Strong answers and clear communication.",
          recommendations: "Practice more system design problems.",
        }),
      });

      if (!response.ok) throw new Error("Failed to end interview");

      // ✅ Stop active state so input hides
      setIsInterviewActive(false);

      // ❌ Remove this line (don’t reset to "00:00")
      // setTimeElapsed("00:00");

      // keep startTime null so timer effect stops ticking
      setStartTime(null);

      toast({
        title: "Interview Completed",
        description: "Redirecting to results page...",
      });

      setTimeout(() => navigate("/results"), 2000);
    } catch (error) {
      console.error("Error ending interview:", error);
      toast({
        title: "Error",
        description: "Failed to end interview. Please try again.",
        variant: "destructive",
      });
    }
  };



  const sendMessage = async () => {
    if (!inputMessage.trim() || !currentSession || isSendingMessage) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setIsSendingMessage(true);

    // Push user msg to chat
    setMessages(prev => [...prev, { sender: "You", text: userMessage }]);

    try {
      const response = await fetch(`${API_BASE}/interview/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: currentSession.id,
          message: userMessage,
        }),
      });

      if (!response.ok) throw new Error("Failed to get AI response");
      const data = await response.json();

      // Push AI msg
      setMessages(prev => [...prev, { sender: "AI", text: data.message }]);
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSendingMessage(false);
    }
  };


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-120px)]">
        {/* AI Avatar Video Chat */}
        <div className="space-y-6">
          <Card className="glass-card border-white/10 bg-transparent">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-orbitron text-xl text-foreground flex items-center">
                  <User className="w-5 h-5 mr-2 text-primary" />
                  AI Interviewer - Sarah ({company?.name || 'Tech Company'})
                </CardTitle>
                <Badge variant="outline" className="glass border-green-500/50 text-green-400">
                  {isInterviewActive ? "Live" : "Ready"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* Video Container */}
              <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg mb-6 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-primary-gradient opacity-20"></div>
                <div className="relative z-10 text-center">
                  <div className="w-24 h-24 bg-primary-gradient rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse">
                    <User className="w-12 h-12 text-white" />
                  </div>
                  <p className="text-foreground font-semibold">AI Interviewer Ready</p>
                  <p className="text-sm text-muted-foreground">Click start to begin interview</p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    size="sm"
                    variant={isMuted ? "destructive" : "outline"}
                    onClick={() => setIsMuted(!isMuted)}
                    className="glass border-white/20"
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant={!isVideoOn ? "destructive" : "outline"}
                    onClick={() => setIsVideoOn(!isVideoOn)}
                    className="glass border-white/20"
                  >
                    {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-mono text-foreground">{timeElapsed}</span>
                </div>
              </div>
            </CardContent>
            
          </Card>
          {/* Input Card - only visible once interview starts */}
          {isInterviewActive && (
            <Card className="glass-card border-white/10 bg-transparent mb-4">
              <CardContent className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your response..."
                  className="flex-1 glass rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground border border-white/10 focus:border-white/20 focus:outline-none"
                  disabled={isSendingMessage}
                />
                <Button
                  onClick={sendMessage}
                  size="sm"
                  disabled={!inputMessage.trim() || isSendingMessage}
                  className="bg-primary-gradient hover:opacity-90 text-white px-4"
                >
                  Send
                </Button>
              </CardContent>
            </Card>
          )}


          {/* Chat Interface */}
          <Card className="glass-card border-white/10 bg-transparent flex-1">
            <CardHeader>
              <CardTitle className="font-orbitron text-lg text-foreground flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-primary" />
                Interview Chat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 h-48 overflow-y-auto mb-4">
                {messages.map((message, index) => (
                  <div 
                    key={index} 
                    className={`glass rounded-lg p-3 ${message.sender === 'You' ? 'ml-8' : ''}`}
                  >
                    <p className="text-sm text-muted-foreground mb-1">{message.sender === 'AI' ? 'AI Interviewer' : 'You'}</p>
                    <p className="text-foreground">{message.text}</p>
                  </div>
                ))}
                {isSendingMessage && (
                  <div className="glass rounded-lg p-3">
                    <p className="text-sm text-muted-foreground mb-1">AI Interviewer</p>
                    <p className="text-foreground">Thinking...</p>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              {/* {isInterviewActive && (
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your response..."
                    className="flex-1 glass rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground border border-white/10 focus:border-white/20 focus:outline-none"
                    disabled={isSendingMessage}
                  />
                  <Button
                    onClick={sendMessage}
                    size="sm"
                    disabled={!inputMessage.trim() || isSendingMessage}
                    className="bg-primary-gradient hover:opacity-90 text-white px-4"
                  >
                    Send
                  </Button>
                </div>
              )} */}
            </CardContent>
          </Card>
        </div>

        {/* Coding Editor */}
        <div className="space-y-6">
          <div className="flex-1">
            <CodeEditor />
          </div>

          {/* Interview Controls */}
          <Card className="glass-card border-white/10 bg-transparent">
            <CardContent className="p-6">
              <div className="flex items-center justify-center space-x-4">
                {!isInterviewActive ? (
                  <Button 
                    size="lg"
                    onClick={startInterview}
                    className="bg-primary-gradient hover:opacity-90 text-white px-8"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Start Interview
                  </Button>
                ) : (
                  <Button 
                    size="lg"
                    variant="destructive"
                    onClick={endInterview}
                    className="px-8"
                  >
                    <Square className="w-5 h-5 mr-2" />
                    End Interview
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InterviewSession;