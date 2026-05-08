import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Check, Trash2, GripVertical, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { useSchedule, useSaveSchedule } from '@/hooks/useSchedule';
import type { ScheduleItem } from '@/lib/store';

const defaultItems = [
  { title: 'Wake Up & Brush Teeth', icon: '🪥', time: '7:00 AM', completed: false },
  { title: 'Breakfast', icon: '🥣', time: '7:30 AM', completed: false },
  { title: 'Learning Games', icon: '🎮', time: '9:00 AM', completed: false },
  { title: 'Speech Practice', icon: '🎤', time: '10:00 AM', completed: false },
  { title: 'Snack Time', icon: '🍎', time: '10:30 AM', completed: false },
  { title: 'Outdoor Play', icon: '🌳', time: '11:00 AM', completed: false },
  { title: 'Lunch', icon: '🍕', time: '12:00 PM', completed: false },
];

const emojiOptions = ['🪥', '🥣', '🎮', '🎤', '🍎', '🌳', '🍕', '📚', '🎨', '🛁', '😴', '🏃', '🎶', '🧩', '👕'];

const firstThenOptions = [
  { label: 'Homework', icon: '📚' },
  { label: 'Speech Practice', icon: '🎤' },
  { label: 'Brush Teeth', icon: '🪥' },
  { label: 'Get Dressed', icon: '👕' },
  { label: 'Eat Breakfast', icon: '🥣' },
  { label: 'Games', icon: '🎮' },
  { label: 'Outside Play', icon: '🌳' },
  { label: 'Watch TV', icon: '📺' },
  { label: 'Tablet Time', icon: '📱' },
  { label: 'Snack', icon: '🍎' },
  { label: 'Nap Time', icon: '😴' },
  { label: 'Story Time', icon: '📖' },
  { label: 'Music', icon: '🎶' },
  { label: 'Art & Crafts', icon: '🎨' },
  { label: 'Bath Time', icon: '🛁' },
];

type TabType = 'daily' | 'firstthen';

export default function SchedulePage() {
  const { activeChild } = useAuth();
  const childId = activeChild?._id || '';
  const [activeTab, setActiveTab] = useState<TabType>('daily');

  // ─── Daily Schedule ───────────────────────────────────────────────────────
  const { data: savedItems, isLoading } = useSchedule(childId);
  const { mutate: saveSchedule } = useSaveSchedule();

  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newIcon, setNewIcon] = useState('📌');
  const [saveTimer, setSaveTimer] = useState<NodeJS.Timeout | null>(null);

  // Seed from DB or defaults
  useEffect(() => {
    if (savedItems && savedItems.length > 0) {
      setItems(savedItems);
    } else if (!isLoading && childId) {
      const defaults = defaultItems.map((i, idx) => ({
        ...i,
        _id: crypto.randomUUID(),
        id: crypto.randomUUID(),
        childId,
        order: idx,
      }));
      setItems(defaults);
      saveSchedule({ childId, items: defaults });
    }
  }, [savedItems, isLoading, childId]);

  // Debounce save on change
  const debouncedSave = useCallback(
    (updatedItems: ScheduleItem[]) => {
      if (!childId) return;
      if (saveTimer) clearTimeout(saveTimer);
      const t = setTimeout(() => saveSchedule({ childId, items: updatedItems }), 1200);
      setSaveTimer(t);
    },
    [childId, saveSchedule, saveTimer]
  );

  const toggleComplete = (id: string) => {
    const updated = items.map((i) =>
      (i._id === id || i.id === id) ? { ...i, completed: !i.completed } : i
    );
    setItems(updated);
    debouncedSave(updated);
  };

  const removeItem = (id: string) => {
    const updated = items.filter((i) => i._id !== id && i.id !== id);
    setItems(updated);
    debouncedSave(updated);
  };

  const addItem = () => {
    if (!newTitle.trim()) return;
    const newItem: ScheduleItem = {
      _id: crypto.randomUUID(),
      id: crypto.randomUUID(),
      title: newTitle,
      icon: newIcon,
      time: newTime || 'Any time',
      completed: false,
      childId,
    };
    const updated = [...items, newItem];
    setItems(updated);
    debouncedSave(updated);
    setNewTitle(''); setNewTime(''); setNewIcon('📌'); setShowAdd(false);
  };

  const onReorder = (newOrder: ScheduleItem[]) => {
    setItems(newOrder);
    debouncedSave(newOrder);
  };

  const completedCount = items.filter((i) => i.completed).length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  // ─── First-Then Board ─────────────────────────────────────────────────────
  const [firstItem, setFirstItem] = useState(firstThenOptions[0]);
  const [thenItem, setThenItem] = useState(firstThenOptions[5]);
  const [selectingFor, setSelectingFor] = useState<'first' | 'then' | null>(null);

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-6">
          <span className="text-5xl block mb-2">📅</span>
          <h1 className="font-heading font-bold text-3xl">Schedule & Routines</h1>
          <p className="text-muted-foreground">Build great daily habits!</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-muted p-1 rounded-2xl">
          {[
            { key: 'daily' as TabType, label: '📋 Daily Schedule' },
            { key: 'firstthen' as TabType, label: '1️⃣ First-Then Board' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 rounded-xl font-heading font-semibold text-sm transition-all ${
                activeTab === tab.key
                  ? 'bg-card shadow-sm text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── Daily Schedule Tab ─── */}
        <AnimatePresence mode="wait">
          {activeTab === 'daily' && (
            <motion.div key="daily" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              {/* Progress */}
              <div className="bg-card rounded-2xl p-4 shadow-md border-2 border-border mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-heading font-bold">Today's Progress</span>
                  <span className="font-heading font-bold text-primary">{completedCount}/{items.length}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-4">
                  <motion.div
                    animate={{ width: `${progress}%` }}
                    className="h-4 rounded-full bg-gradient-to-r from-game-green to-game-teal"
                  />
                </div>
                {progress === 100 && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mt-2 font-heading font-bold text-success">
                    🎉 All tasks completed! Amazing job!
                  </motion.p>
                )}
              </div>

              {isLoading ? (
                <p className="text-center text-muted-foreground animate-pulse py-6 font-heading">Loading schedule...</p>
              ) : (
                <Reorder.Group values={items} onReorder={onReorder} className="space-y-3">
                  {items.map((item) => (
                    <Reorder.Item key={item._id ?? item.id} value={item}>
                      <motion.div
                        layout
                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                          item.completed ? 'bg-success/10 border-success/30' : 'bg-card border-border'
                        }`}
                      >
                        <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab shrink-0" />
                        <button
                          onClick={() => toggleComplete((item._id ?? item.id)!)}
                          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                            item.completed ? 'bg-success border-success' : 'border-border hover:border-primary'
                          }`}
                        >
                          {item.completed && <Check className="w-4 h-4 text-success-foreground" />}
                        </button>
                        <span className="text-2xl shrink-0">{item.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`font-heading font-semibold ${item.completed ? 'line-through opacity-50' : ''}`}>
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{item.time}</p>
                        </div>
                        <button
                          onClick={() => removeItem((item._id ?? item.id)!)}
                          className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </motion.div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* Add task */}
              <AnimatePresence>
                {showAdd && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-4 p-4 bg-card rounded-2xl border-2 border-primary/20 space-y-3">
                      <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Task name" className="rounded-xl" />
                      <Input value={newTime} onChange={(e) => setNewTime(e.target.value)} placeholder="Time (e.g., 3:00 PM)" className="rounded-xl" />
                      <div>
                        <p className="text-sm font-heading font-semibold mb-2">Choose icon:</p>
                        <div className="flex flex-wrap gap-2">
                          {emojiOptions.map((e) => (
                            <button key={e} onClick={() => setNewIcon(e)}
                              className={`text-xl p-1.5 rounded-lg ${newIcon === e ? 'bg-primary/20 ring-2 ring-primary' : 'hover:bg-muted'}`}>
                              {e}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={addItem} className="flex-1 rounded-xl bg-primary text-primary-foreground font-heading font-bold">Add Task</Button>
                        <Button onClick={() => setShowAdd(false)} variant="outline" className="rounded-xl">Cancel</Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={() => setShowAdd(!showAdd)}
                variant="outline"
                className="w-full mt-4 rounded-xl border-2 border-dashed border-primary/30 font-heading font-semibold"
              >
                <Plus className="w-4 h-4 mr-2" /> Add New Task
              </Button>
            </motion.div>
          )}

          {/* ─── First-Then Board Tab ─── */}
          {activeTab === 'firstthen' && (
            <motion.div key="firstthen" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div className="mb-4 p-3 bg-accent/20 rounded-2xl text-center text-sm text-muted-foreground">
                🌟 Show this board to your child to explain what comes next!
              </div>

              {/* The First-Then board */}
              <div className="flex items-center gap-3 mb-6">
                {/* FIRST card */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectingFor(selectingFor === 'first' ? null : 'first')}
                  className={`flex-1 p-6 rounded-3xl border-4 text-center transition-all shadow-lg ${
                    selectingFor === 'first' ? 'border-game-orange bg-game-orange/10' : 'border-game-blue/40 bg-game-blue/5 hover:border-game-blue'
                  }`}
                >
                  <div className="text-xs font-heading font-bold text-game-blue mb-2 uppercase tracking-widest">FIRST</div>
                  <span className="text-7xl block mb-3">{firstItem.icon}</span>
                  <span className="font-heading font-bold text-xl">{firstItem.label}</span>
                  <p className="text-xs text-muted-foreground mt-2">Tap to change</p>
                </motion.button>

                {/* Arrow */}
                <div className="shrink-0 flex flex-col items-center">
                  <ArrowRight className="w-8 h-8 text-muted-foreground" />
                </div>

                {/* THEN card */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectingFor(selectingFor === 'then' ? null : 'then')}
                  className={`flex-1 p-6 rounded-3xl border-4 text-center transition-all shadow-lg ${
                    selectingFor === 'then' ? 'border-game-orange bg-game-orange/10' : 'border-game-green/40 bg-game-green/5 hover:border-game-green'
                  }`}
                >
                  <div className="text-xs font-heading font-bold text-game-green mb-2 uppercase tracking-widest">THEN</div>
                  <span className="text-7xl block mb-3">{thenItem.icon}</span>
                  <span className="font-heading font-bold text-xl">{thenItem.label}</span>
                  <p className="text-xs text-muted-foreground mt-2">Tap to change</p>
                </motion.button>
              </div>

              {/* Option picker */}
              <AnimatePresence>
                {selectingFor && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-card rounded-2xl p-4 border-2 border-border shadow-md"
                  >
                    <p className="font-heading font-bold text-sm mb-3">
                      Choose for <span className="text-primary capitalize">{selectingFor}</span>:
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {firstThenOptions.map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() => {
                            if (selectingFor === 'first') setFirstItem(opt);
                            else setThenItem(opt);
                            setSelectingFor(null);
                          }}
                          className="flex flex-col items-center p-3 rounded-xl border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                        >
                          <span className="text-3xl">{opt.icon}</span>
                          <span className="text-xs font-heading font-semibold mt-1 text-center">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => setSelectingFor(null)}
                      className="w-full mt-3 rounded-xl font-heading"
                    >
                      Cancel
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Presentation hint */}
              {!selectingFor && (
                <div className="mt-4 p-4 bg-muted/30 rounded-2xl">
                  <p className="text-sm font-heading font-semibold mb-2">💡 How to use:</p>
                  <ul className="text-sm text-muted-foreground space-y-1.5">
                    <li>• Show the board to your child on a tablet or screen</li>
                    <li>• Point to FIRST: "First we do {firstItem.label}"</li>
                    <li>• Point to THEN: "Then you get {thenItem.label}!"</li>
                    <li>• Tap either card to change the activity</li>
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
