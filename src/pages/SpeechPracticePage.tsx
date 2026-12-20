import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import RewardAnimation from '@/components/RewardAnimation';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useAddSpeechAttempt } from '@/hooks/useSpeechAttempts';
import { useChildProgress } from '@/hooks/useSchool';

const wordSets = [
  { word: 'Cat', image: '🐱', hint: 'A fluffy pet that says meow' },
  { word: 'Dog', image: '🐶', hint: 'A loyal pet that says woof' },
  { word: 'Ball', image: '⚽', hint: 'You kick it or throw it' },
  { word: 'Sun', image: '☀️', hint: 'It shines in the sky' },
  { word: 'Fish', image: '🐟', hint: 'It swims in water' },
  { word: 'Bird', image: '🐦', hint: 'It has wings and can fly' },
  { word: 'Tree', image: '🌳', hint: 'It has leaves and a trunk' },
  { word: 'Moon', image: '🌙', hint: 'You see it at night' },
  { word: 'Star', image: '⭐', hint: 'It twinkles in the sky' },
  { word: 'Cake', image: '🎂', hint: 'A yummy birthday treat' },
];

export default function SpeechPracticePage() {
  const { activeChild } = useAuth();
  const { mutate: addSpeech } = useAddSpeechAttempt();
  // Opened from an assignment: /speech?assignment=<id>
  const [params] = useSearchParams();
  const assignmentId = params.get('assignment');
  const { data: progress } = useChildProgress(assignmentId ? activeChild?._id : undefined);
  // Today's entry for this task (daily tasks count today's words only)
  const task = progress?.today.tasks.find((t) => t.assignment._id === assignmentId);
  const assignment = task && { ...task.assignment, status: task.status, result: task.result };
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState<{ score: number; feedback: string } | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [practiced, setPracticed] = useState(0);

  const current = wordSets[currentIndex];

  const speakWord = () => {
    const utterance = new SpeechSynthesisUtterance(current.word);
    utterance.rate = 0.7;
    utterance.pitch = 1.1;
    speechSynthesis.speak(utterance);
  };

  const startRecording = () => {
    setIsRecording(true);
    setResult(null);

    // Simulate recording for 3 seconds then give dummy AI feedback
    setTimeout(() => {
      setIsRecording(false);
      const score = Math.floor(Math.random() * 40) + 60; // 60-100
      const feedbacks = [
        { min: 90, msg: "Amazing pronunciation! 🌟", emoji: "🎉" },
        { min: 75, msg: "Great effort! Almost perfect! 👏", emoji: "😊" },
        { min: 60, msg: "Good try! Keep practicing! 💪", emoji: "🤗" },
      ];
      const fb = feedbacks.find(f => score >= f.min) || feedbacks[2];
      setResult({ score, feedback: fb.msg });

      if (activeChild?._id) {
        addSpeech({ childId: activeChild._id, word: current.word, score, date: new Date().toISOString(), assignmentId });
      }
      setPracticed(p => p + 1);

      if (practiced >= 4) {
        setTimeout(() => setShowReward(true), 1500);
      }
    }, 3000);
  };

  const nextWord = () => {
    setResult(null);
    setCurrentIndex((currentIndex + 1) % wordSets.length);
  };

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-2">🎤</span>
          <h1 className="font-heading font-bold text-3xl">Speech Practice</h1>
          <p className="text-muted-foreground">Practice saying words clearly</p>
          <p className="text-sm text-muted-foreground mt-1">Words practiced today: {practiced}</p>
        </div>

        {assignment && (
          <div className={`mb-6 p-4 rounded-2xl border-2 text-center ${assignment.status === 'completed' ? 'bg-success/10 border-success/30' : 'bg-primary/5 border-primary/20'}`}>
            <p className="font-heading font-bold">📝 {assignment.title}</p>
            {assignment.instructions && <p className="text-sm text-muted-foreground">{assignment.instructions}</p>}
            <p className="font-heading font-semibold text-primary mt-1">
              {assignment.status === 'completed'
                ? '✅ Exercise done! Great work!'
                : `${assignment.result?.attempts ?? 0} of ${assignment.targetCount} words`}
            </p>
            {assignment.status === 'completed' && (
              <Link to="/home" className="inline-block mt-2 text-sm font-heading font-semibold text-primary underline">Back to my tasks</Link>
            )}
          </div>
        )}

        {/* Word Card */}
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card rounded-3xl p-8 shadow-lg border-2 border-border text-center"
        >
          <motion.span
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-8xl block mb-4"
          >
            {current.image}
          </motion.span>

          <h2 className="font-heading font-extrabold text-4xl tracking-wide">{current.word}</h2>
          <p className="text-muted-foreground mt-2">{current.hint}</p>

          {/* Listen button */}
          <Button
            onClick={speakWord}
            variant="outline"
            className="mt-4 rounded-xl border-2 font-heading font-semibold"
          >
            <Volume2 className="w-4 h-4 mr-2" /> Listen
          </Button>

          {/* Record button */}
          <div className="mt-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={isRecording ? undefined : startRecording}
              className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center shadow-lg transition-all ${
                isRecording
                  ? 'bg-destructive animate-pulse'
                  : 'bg-gradient-to-br from-game-orange to-secondary'
              }`}
            >
              {isRecording ? (
                <MicOff className="w-10 h-10 text-destructive-foreground" />
              ) : (
                <Mic className="w-10 h-10 text-primary-foreground" />
              )}
            </motion.button>
            <p className="text-sm text-muted-foreground mt-3">
              {isRecording ? '🔴 Listening... Say the word!' : 'Tap to record your voice'}
            </p>
          </div>

          {/* Feedback */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 p-4 bg-muted rounded-2xl"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="text-2xl">
                    {result.score >= 90 ? '🌟' : result.score >= 75 ? '😊' : '💪'}
                  </span>
                  <span className="font-heading font-bold text-xl">
                    Score: {result.score}%
                  </span>
                </div>
                <p className="font-heading font-semibold">{result.feedback}</p>

                {/* Score bar */}
                <div className="w-full bg-border rounded-full h-3 mt-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    className={`h-3 rounded-full ${
                      result.score >= 90 ? 'bg-success' : result.score >= 75 ? 'bg-game-blue' : 'bg-game-orange'
                    }`}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next word */}
          <div className="mt-6 flex gap-3 justify-center">
            <Button onClick={nextWord} variant="outline" className="rounded-xl font-heading font-semibold">
              <RotateCcw className="w-4 h-4 mr-2" /> Next Word
            </Button>
          </div>
        </motion.div>

        {/* Info */}
        <div className="mt-6 p-4 bg-accent/20 rounded-2xl text-center">
          <p className="text-sm text-muted-foreground">
            🔑 <strong>Tip:</strong> Replace the dummy API key in your environment with a real Speech-to-Text API key for accurate pronunciation feedback.
          </p>
        </div>

        <RewardAnimation show={showReward} stars={3} message="Great Practice Session!" onComplete={() => setShowReward(false)} />
      </div>
    </AppLayout>
  );
}
