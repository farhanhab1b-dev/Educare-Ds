import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, Mic, Bot, CalendarDays, BarChart3, Heart, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: '🎮', title: 'Learning Games', desc: 'Fun matching, memory & puzzle games that build cognitive skills', color: 'bg-game-green/10 border-game-green/30' },
  { icon: '🎤', title: 'Speech Practice', desc: 'AI-powered pronunciation feedback with encouraging coaching', color: 'bg-game-orange/10 border-game-orange/30' },
  { icon: '🤖', title: 'AI Buddy', desc: 'A friendly virtual companion that motivates and supports', color: 'bg-game-purple/10 border-game-purple/30' },
  { icon: '📅', title: 'Visual Schedules', desc: 'Daily routine boards with pictures, checklists & rewards', color: 'bg-game-blue/10 border-game-blue/30' },
  { icon: '😊', title: 'Emotion Awareness', desc: 'Gentle engagement detection to keep learning fun', color: 'bg-game-pink/10 border-game-pink/30' },
  { icon: '📊', title: 'Parent Dashboard', desc: 'Track progress, customize settings, generate reports', color: 'bg-game-teal/10 border-game-teal/30' },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="container mx-auto flex items-center justify-between py-5 px-4">
        <div className="flex items-center gap-2 font-heading font-bold text-2xl">
          <span className="text-3xl">🌟</span>
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            EduCare-DS
          </span>
        </div>
        <div className="flex gap-3">
          <Link to="/login">
            <Button variant="ghost" className="font-heading font-semibold rounded-xl">Log In</Button>
          </Link>
          <Link to="/register">
            <Button className="font-heading font-semibold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 pt-12 pb-20">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 10 }}
            className="text-7xl mb-6"
          >
            🌈
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading font-extrabold text-4xl md:text-6xl leading-tight"
          >
            Learning Made{' '}
            <span className="bg-gradient-to-r from-primary via-game-purple to-secondary bg-clip-text text-transparent">
              Bright & Fun
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto"
          >
            An interactive web app designed for children with Down syndrome — combining games, speech practice, AI support, and daily routines in one joyful platform.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 flex gap-4 justify-center flex-wrap"
          >
            <Link to="/register">
              <Button size="lg" className="game-button bg-primary text-primary-foreground text-lg px-10">
                <Sparkles className="w-5 h-5 mr-2" /> Start Learning
              </Button>
            </Link>
            <a href="#features">
              <Button size="lg" variant="outline" className="game-button text-lg px-10 border-2">
                See Features
              </Button>
            </a>
          </motion.div>
        </div>

        {/* Floating emojis */}
        <div className="relative max-w-xl mx-auto mt-8">
          {['🎨', '📚', '🎶', '🧩', '✨'].map((emoji, i) => (
            <motion.span
              key={i}
              className="absolute text-3xl"
              style={{ left: `${15 + i * 18}%`, top: `${10 + (i % 3) * 20}px` }}
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 + i * 0.3, delay: i * 0.2 }}
            >
              {emoji}
            </motion.span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 pb-20">
        <h2 className="font-heading font-bold text-3xl text-center mb-12">
          Everything in <span className="text-primary">One Place</span>
        </h2>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={item}
              className={`child-card p-6 border-2 ${f.color}`}
            >
              <span className="text-4xl block mb-3">{f.icon}</span>
              <h3 className="font-heading font-bold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Trust */}
      <section className="bg-primary/5 py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { icon: <Heart className="w-8 h-8 text-secondary" />, title: 'Built with Love', desc: 'Designed specifically for children with Down syndrome' },
              { icon: <Shield className="w-8 h-8 text-primary" />, title: 'Safe & Private', desc: 'All data stays on your device. No cloud storage of sensitive info' },
              { icon: <Sparkles className="w-8 h-8 text-game-purple" />, title: 'AI-Powered', desc: 'Smart speech feedback and engagement detection' },
            ].map((item) => (
              <div key={item.title} className="flex flex-col items-center gap-3">
                {item.icon}
                <h3 className="font-heading font-bold text-lg">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-10 text-center text-muted-foreground text-sm">
        <p>🌟 EduCare-DS — Interactive Learning for Children with Down Syndrome</p>
        <p className="mt-1">Made with ❤️ as an educational support tool</p>
      </footer>
    </div>
  );
}
