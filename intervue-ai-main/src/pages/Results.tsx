import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ResultsContent from "@/components/ResultsContent";

const Results = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <ResultsContent />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Results;