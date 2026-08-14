export interface StrengthMessage {
  id: number;
  message: string;
  category: "Courage" | "Strength" | "Discipline" | "Focus" | "Devotion" | "Humility" | "Perseverance" | "Faith" | "Patience" | "Self-control" | "Confidence" | "Service";
  challenge: string;
}

export const strengthMessages: StrengthMessage[] = [
  {
    id: 1,
    message: "Train your mind to face fear with courage.",
    category: "Courage",
    challenge: "What is one fear you will face directly today, even if it is small?"
  },
  {
    id: 2,
    message: "True strength does not need to prove itself.",
    category: "Strength",
    challenge: "How can you show quiet resilience instead of seeking validation today?"
  },
  {
    id: 3,
    message: "Keep moving forward even when the path feels difficult.",
    category: "Perseverance",
    challenge: "Identify a task you want to avoid. Write down how you will take the first step anyway."
  },
  {
    id: 4,
    message: "A focused mind does not chase every distraction.",
    category: "Focus",
    challenge: "Commit to 30 minutes of deep focus without checking your phone. What will you work on?"
  },
  {
    id: 5,
    message: "Discipline is doing what must be done, even when you don't feel like doing it.",
    category: "Discipline",
    challenge: "What routine habit will you strictly complete today without making excuses?"
  },
  {
    id: 6,
    message: "Remember your strength when doubt becomes loud.",
    category: "Confidence",
    challenge: "Write down one major obstacle you have overcome in the past to remind yourself of your capability."
  },
  {
    id: 7,
    message: "Be humble in strength and strong in character.",
    category: "Humility",
    challenge: "Listen to someone today without interrupting or trying to show you know better."
  },
  {
    id: 8,
    message: "Faith is the anchor that keeps you steady in the storm.",
    category: "Faith",
    challenge: "When a moment of worry arises today, what thought of reassurance will you hold onto?"
  },
  {
    id: 9,
    message: "Patience is not the absence of action, but the wisdom of timing.",
    category: "Patience",
    challenge: "How will you respond calmly if something gets delayed or does not go as planned today?"
  },
  {
    id: 10,
    message: "Self-control is the ultimate victory over one's own impulses.",
    category: "Self-control",
    challenge: "What temptation or reaction will you consciously restrain yourself from today?"
  },
  {
    id: 11,
    message: "True service is acting without expecting anything in return.",
    category: "Service",
    challenge: "Do one small act of kindness for someone today without expecting recognition."
  },
  {
    id: 12,
    message: "Let your devotion be your shield and your action be your sword.",
    category: "Devotion",
    challenge: "What noble purpose or value will you dedicate your hard work to today?"
  },
  {
    id: 13,
    message: "Courage is not the absence of fear, but the decision that something else is more important.",
    category: "Courage",
    challenge: "Write down what target is important enough for you to push through discomfort today."
  },
  {
    id: 14,
    message: "The waves do not break the mountain; they are broken by it. Remain standing.",
    category: "Strength",
    challenge: "In what area of your life will you stand firm and not give up today?"
  },
  {
    id: 15,
    message: "Purity of intention is the highest power. Keep your actions clean.",
    category: "Humility",
    challenge: "Check your motive behind a key task today. Ensure it is driven by duty and honesty."
  }
];
