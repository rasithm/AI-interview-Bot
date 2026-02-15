import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CompanyGrid from "@/components/CompanyGrid";

const Companies = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="font-orbitron text-4xl md:text-5xl font-bold mb-6 bg-hero-gradient bg-clip-text text-transparent">
              Partner Companies
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Practice interviews with top tech companies and get personalized feedback from AI avatars.
            </p>
          </div>
          <CompanyGrid />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Companies;