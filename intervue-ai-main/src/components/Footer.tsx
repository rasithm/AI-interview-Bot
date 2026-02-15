const Footer = () => {
  return (
    <footer className="glass border-t border-white/10 py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 bg-primary-gradient rounded"></div>
            <span className="font-orbitron font-bold text-lg text-foreground">
              AI Interview Bot
            </span>
          </div>
          <div className="text-center md:text-right">
            <p className="text-sm text-muted-foreground">
              © 2024 AI Interview Bot. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Welcome to the Future of Interviews
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;