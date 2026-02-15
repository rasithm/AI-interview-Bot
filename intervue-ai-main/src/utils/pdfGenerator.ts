import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface InterviewResult {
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

export const generatePDFReport = async (result: InterviewResult): Promise<void> => {
  const pdf = new jsPDF();
  
  // Header
  pdf.setFontSize(20);
  pdf.setTextColor(59, 130, 246); // Primary blue
  pdf.text('Interview Performance Report', 20, 30);
  
  // Date
  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 40);
  
  // Company and Position
  pdf.setFontSize(14);
  pdf.setTextColor(0, 0, 0);
  pdf.text(`Company: ${result.interview_sessions.company}`, 20, 55);
  pdf.text(`Position: ${result.interview_sessions.position}`, 20, 65);
  pdf.text(`Duration: ${Math.floor(result.interview_sessions.duration / 60)} minutes`, 20, 75);
  
  // Scores Section
  pdf.setFontSize(16);
  pdf.setTextColor(59, 130, 246);
  pdf.text('Performance Scores', 20, 95);
  
  pdf.setFontSize(12);
  pdf.setTextColor(0, 0, 0);
  pdf.text(`Overall Score: ${result.overall_score}/100`, 20, 110);
  pdf.text(`Technical Skills: ${result.technical_score}/100`, 20, 120);
  pdf.text(`Communication: ${result.communication_score}/100`, 20, 130);
  pdf.text(`Problem Solving: ${result.problem_solving_score}/100`, 20, 140);
  
  // Feedback Section
  pdf.setFontSize(16);
  pdf.setTextColor(59, 130, 246);
  pdf.text('Detailed Feedback', 20, 160);
  
  pdf.setFontSize(10);
  pdf.setTextColor(0, 0, 0);
  const feedbackLines = pdf.splitTextToSize(result.feedback, 170);
  pdf.text(feedbackLines, 20, 175);
  
  // Save the PDF
  pdf.save(`interview-report-${result.interview_sessions.company.toLowerCase().replace(/\s+/g, '-')}.pdf`);
};

export const generateCertificate = async (result: InterviewResult): Promise<void> => {
  const pdf = new jsPDF('landscape');
  
  // Certificate background
  pdf.setFillColor(248, 250, 252); // Light gray background
  pdf.rect(0, 0, 297, 210, 'F');
  
  // Border
  pdf.setDrawColor(59, 130, 246);
  pdf.setLineWidth(3);
  pdf.rect(10, 10, 277, 190);
  
  // Inner border
  pdf.setLineWidth(1);
  pdf.rect(15, 15, 267, 180);
  
  // Certificate title
  pdf.setFontSize(28);
  pdf.setTextColor(59, 130, 246);
  pdf.text('CERTIFICATE OF COMPLETION', 148.5, 50, { align: 'center' });
  
  // Subtitle
  pdf.setFontSize(14);
  pdf.setTextColor(100, 100, 100);
  pdf.text('Technical Interview Assessment', 148.5, 65, { align: 'center' });
  
  // Recipient
  pdf.setFontSize(16);
  pdf.setTextColor(0, 0, 0);
  pdf.text('This certifies that', 148.5, 90, { align: 'center' });
  
  pdf.setFontSize(20);
  pdf.setTextColor(59, 130, 246);
  pdf.text('Interview Candidate', 148.5, 105, { align: 'center' });
  
  // Achievement text
  pdf.setFontSize(14);
  pdf.setTextColor(0, 0, 0);
  pdf.text(`has successfully completed a technical interview for`, 148.5, 125, { align: 'center' });
  pdf.text(`${result.interview_sessions.position} at ${result.interview_sessions.company}`, 148.5, 140, { align: 'center' });
  pdf.text(`with an overall score of ${result.overall_score}/100`, 148.5, 155, { align: 'center' });
  
  // Date
  pdf.setFontSize(12);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Date: ${new Date(result.created_at).toLocaleDateString()}`, 148.5, 175, { align: 'center' });
  
  // Save the certificate
  pdf.save(`interview-certificate-${result.interview_sessions.company.toLowerCase().replace(/\s+/g, '-')}.pdf`);
};