import { useState, useRef, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { Send } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Message {
  role: 'user' | 'buddy';
  text: string;
}

const buddyResponses: Record<string, string[]> = {
  hello: ["Hi there! 🌟 I'm so happy to see you!", "Hello friend! Ready to have fun today? 🎉"],
  hi: ["Hey! 😊 What would you like to do?", "Hi! I missed you! Let's learn something cool! 🌈"],
  how: ["I'm feeling great! Thanks for asking! 💖", "I'm wonderful! How about you? 😊"],
  play: ["Let's play! How about a memory game? 🎮", "Playing is the best! Try the color matching game! 🌈"],
  sad: ["Oh no! 🤗 Here's a big virtual hug for you! Everything will be okay!", "It's okay to feel sad sometimes. Want to play a fun game to cheer up? 🎮"],
  happy: ["Yay! I'm happy too! 🎉 Your smile makes the world brighter! ☀️", "That's wonderful! Happy feelings are the best! 💖"],
  help: ["I'm here to help! What do you need? 😊", "Of course! I'll always help you! What's up? 🌟"],
  game: ["Games are so fun! Try Color Match or Memory Match! 🎮", "Let's play! Which game do you want? 🎲"],
  learn: ["Learning is awesome! You're so smart! 🧠", "Let's learn together! What interests you? 📚"],
  thank: ["You're welcome! You're amazing! 🌟", "Aww, thank you for being so kind! 💖"],
  bye: ["Bye bye! Come back soon! I'll miss you! 👋", "See you later, superstar! 🌟"],
  good: ["You ARE good! You're doing amazing! ⭐", "That's so good to hear! Keep being awesome! 🎉"],
  default: [
    "That's interesting! Tell me more! 😊",
    "Wow, you're so smart! 🌟",
    "I love talking with you! What else is on your mind? 💭",
    "You're doing great! Keep going! 🎉",
    "That's really cool! 😄",
  ],
};

function getBuddyResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const [key, responses] of Object.entries(buddyResponses)) {
    if (key !== 'default' && lower.includes(key)) {
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  return buddyResponses.default[Math.floor(Math.random() * buddyResponses.default.length)];
}

export default function CompanionPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'buddy', text: "Hi there! 🌟 I'm Buddy, your learning friend! How are you feeling today? 😊" },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const quickButtons = ['Hi! 👋', "Let's play! 🎮", 'I feel happy! 😊', 'Help me! 🤗'];

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = getBuddyResponse(text);
      setMessages(prev => [...prev, { role: 'buddy', text: response }]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-4">
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="text-6xl inline-block"
          >
            🤖
          </motion.span>
          <h1 className="font-heading font-bold text-2xl mt-2">Buddy Chat</h1>
          <p className="text-muted-foreground text-sm">Your friendly AI companion</p>
        </div>

        {/* Chat area */}
        <div className="bg-card rounded-3xl border-2 border-border shadow-lg overflow-hidden">
          <div ref={scrollRef} className="h-96 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] p-3 rounded-2xl font-body ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-br-md'
                    : 'bg-muted text-foreground rounded-bl-md'
                }`}>
                  {msg.role === 'buddy' && <span className="text-lg mr-1">🤖</span>}
                  {msg.text}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-muted p-3 rounded-2xl rounded-bl-md">
                  <span className="text-lg mr-1">🤖</span>
                  <span className="animate-pulse">typing...</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Quick buttons */}
          <div className="px-4 py-2 border-t border-border flex gap-2 overflow-x-auto">
            {quickButtons.map((btn) => (
              <button
                key={btn}
                onClick={() => sendMessage(btn)}
                className="whitespace-nowrap px-3 py-1.5 bg-accent/40 rounded-full text-sm font-heading font-semibold hover:bg-accent transition-colors"
              >
                {btn}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
              placeholder="Type a message..."
              className="rounded-xl"
            />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => sendMessage(input)}
              className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        <div className="mt-4 p-3 bg-accent/20 rounded-xl text-center text-sm text-muted-foreground">
          🔑 <strong>Tip:</strong> Replace the dummy key with a real AI API key for intelligent conversations.
        </div>
      </div>
    </AppLayout>
  );
}
