import AuthForm from "@/components/AuthForm";

const Auth = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="absolute inset-0 bg-hero-gradient opacity-20"></div>
      <AuthForm />
    </div>
  );
};

export default Auth;