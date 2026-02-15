interface Company {
  name: string;
  description: string;
  matchReason: string;
  difficulty: 'Entry' | 'Mid' | 'Senior';
  logo: string;
}

export const getCompanyRecommendations = (overallScore: number): Company[] => {
  const companies: Company[] = [
    {
      name: 'Google',
      description: 'Leading technology company focusing on search, cloud computing, and AI.',
      matchReason: 'Strong technical skills and problem-solving abilities',
      difficulty: 'Senior',
      logo: '🔍'
    },
    {
      name: 'Microsoft',
      description: 'Global technology corporation developing software and cloud services.',
      matchReason: 'Excellent communication and technical expertise',
      difficulty: 'Senior',
      logo: '🪟'
    },
    {
      name: 'Amazon',
      description: 'E-commerce and cloud computing giant with diverse tech opportunities.',
      matchReason: 'Strong problem-solving and system design skills',
      difficulty: 'Mid',
      logo: '📦'
    },
    {
      name: 'Meta',
      description: 'Social media and virtual reality technology company.',
      matchReason: 'Innovation mindset and technical proficiency',
      difficulty: 'Senior',
      logo: '📱'
    },
    {
      name: 'Netflix',
      description: 'Streaming entertainment service with cutting-edge technology.',
      matchReason: 'Creative problem-solving and scalability mindset',
      difficulty: 'Mid',
      logo: '🎬'
    },
    {
      name: 'Spotify',
      description: 'Music streaming platform with focus on user experience.',
      matchReason: 'Product-focused thinking and technical skills',
      difficulty: 'Mid',
      logo: '🎵'
    },
    {
      name: 'Airbnb',
      description: 'Platform for unique travel experiences and accommodation.',
      matchReason: 'User-centric design and technical implementation',
      difficulty: 'Mid',
      logo: '🏠'
    },
    {
      name: 'Uber',
      description: 'Transportation and delivery platform with complex systems.',
      matchReason: 'System design and real-time problem solving',
      difficulty: 'Mid',
      logo: '🚗'
    },
    {
      name: 'Shopify',
      description: 'E-commerce platform empowering businesses worldwide.',
      matchReason: 'Business logic understanding and technical skills',
      difficulty: 'Entry',
      logo: '🛒'
    },
    {
      name: 'Stripe',
      description: 'Financial infrastructure for internet businesses.',
      matchReason: 'Attention to detail and system reliability focus',
      difficulty: 'Mid',
      logo: '💳'
    },
    {
      name: 'Slack',
      description: 'Business communication and collaboration platform.',
      matchReason: 'Communication skills and technical proficiency',
      difficulty: 'Entry',
      logo: '💬'
    },
    {
      name: 'Zoom',
      description: 'Video communications platform for modern workforce.',
      matchReason: 'Performance optimization and user experience focus',
      difficulty: 'Entry',
      logo: '📹'
    }
  ];

  // Filter companies based on score
  let recommendedCompanies: Company[] = [];
  
  if (overallScore >= 85) {
    // High score - recommend top-tier companies
    recommendedCompanies = companies.filter(c => c.difficulty === 'Senior').slice(0, 4);
  } else if (overallScore >= 70) {
    // Good score - recommend mid-level companies with some senior options
    const seniorCompanies = companies.filter(c => c.difficulty === 'Senior').slice(0, 2);
    const midCompanies = companies.filter(c => c.difficulty === 'Mid').slice(0, 2);
    recommendedCompanies = [...seniorCompanies, ...midCompanies];
  } else if (overallScore >= 60) {
    // Decent score - recommend mid-level companies
    recommendedCompanies = companies.filter(c => c.difficulty === 'Mid').slice(0, 4);
  } else {
    // Entry level - recommend entry-level companies and some mid-level
    const entryCompanies = companies.filter(c => c.difficulty === 'Entry');
    const midCompanies = companies.filter(c => c.difficulty === 'Mid').slice(0, 2);
    recommendedCompanies = [...entryCompanies, ...midCompanies].slice(0, 4);
  }
  
  return recommendedCompanies;
};

export const getScoreAnalysis = (overallScore: number): string => {
  if (overallScore >= 85) {
    return "Excellent performance! You're ready for senior-level positions at top-tier companies.";
  } else if (overallScore >= 70) {
    return "Strong performance! You have the skills for mid to senior-level positions.";
  } else if (overallScore >= 60) {
    return "Good foundation! Focus on strengthening key areas to reach senior positions.";
  } else {
    return "Keep practicing! Consider entry-level positions while developing your skills further.";
  }
};