import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface Company {
  id: string;
  name: string;
  description: string;
  industry: string;
}

const CompanyGrid = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('name');

      if (error) throw error;
      setCompanies(data || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCompanyLogo = (name: string) => {
    const logos: { [key: string]: string } = {
      'Google': 'G',
      'Microsoft': 'M',
      'Amazon': 'A',
      'Apple': 'A',
      'Meta': 'F',
      'Netflix': 'N',
      'Tesla': 'T',
      'Spotify': 'S'
    };
    return logos[name] || name.charAt(0);
  };

  const getCompanyColor = (name: string) => {
    const colors: { [key: string]: string } = {
      'Google': 'from-blue-500 to-green-500',
      'Microsoft': 'from-blue-600 to-blue-400',
      'Amazon': 'from-orange-500 to-yellow-500',
      'Apple': 'from-gray-600 to-gray-400',
      'Meta': 'from-blue-500 to-purple-600',
      'Netflix': 'from-red-600 to-red-400',
      'Tesla': 'from-red-500 to-pink-500',
      'Spotify': 'from-green-500 to-green-400'
    };
    return colors[name] || 'from-purple-500 to-blue-500';
  };

  const startInterview = (company: Company) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    // Navigate to interview page with company info
    navigate('/interview', { state: { company } });
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading companies...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {companies.map((company) => (
        <Card 
          key={company.id} 
          className="glass-card border-white/10 bg-transparent group hover:scale-105 transition-all duration-300 overflow-hidden"
        >
          <CardContent className="p-6">
            {/* Company Logo */}
            <div className="flex items-center mb-6">
              <div className={`w-16 h-16 bg-gradient-to-br ${getCompanyColor(company.name)} rounded-xl flex items-center justify-center mr-4`}>
                <span className="text-white font-bold text-2xl">{getCompanyLogo(company.name)}</span>
              </div>
              <div>
                <h3 className="font-orbitron font-bold text-xl text-foreground">{company.name}</h3>
                <div className="flex items-center space-x-2 mt-1">
                  <Building2 className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{company.industry}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {company.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center glass rounded-lg py-3">
                <p className="text-sm text-muted-foreground">Interviews</p>
                <p className="font-semibold text-foreground">Available</p>
              </div>
              <div className="text-center glass rounded-lg py-3">
                <p className="text-sm text-muted-foreground">Difficulty</p>
                <p className="font-semibold text-foreground">Advanced</p>
              </div>
            </div>

            {/* CTA Button */}
            <Button 
              onClick={() => startInterview(company)}
              className="w-full bg-transparent border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all duration-300 group"
            >
              <span className="flex items-center justify-center">
                Start Interview Prep
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default CompanyGrid;