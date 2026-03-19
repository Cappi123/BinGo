import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ScrollArea } from "../components/ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Label } from "../components/ui/label";
import { CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import AppShell from "../components/AppShell";
import { useInsertMinigameSession } from "../lib/hooks";

// ----------------------------------------------------------
// 1️⃣ Quiz Question Data
// ----------------------------------------------------------
const quizzes: Record<
  number,
  {
    minigameId: string;
    title: string;
    question: string;
    options: { text: string; correct: boolean }[];
  }
> = {
  1: {
    minigameId: "2d9b5d4e-736f-426b-ba25-bdf06a92295a",
    title: "E-waste Quiz",
    question:
      "Which of the following items should go into an e-waste recycling bin?",
    options: [
      { text: "Plastic water bottle", correct: false },
      { text: "Old smartphone", correct: true },
      { text: "Paper packaging", correct: false },
      { text: "Aluminium can", correct: false },
    ],
  },
  2: {
    minigameId: "7d3e8194-ad95-432a-93b3-89800bba2d47",
    title: "Plastic Sorting Quiz",
    question: "Which plastic type is commonly recyclable?",
    options: [
      { text: "PVC (#3)", correct: false },
      { text: "PET (#1)", correct: true },
      { text: "Polystyrene (#6)", correct: false },
      { text: "Acrylic", correct: false },
    ],
  },
  3: {
    minigameId: "972a46a3-bead-4b86-ba88-05156b433b60",
    title: "Paper Recycling Quiz",
    question: "Which paper type is NOT recyclable?",
    options: [
      { text: "Cardboard", correct: false },
      { text: "Tissue paper", correct: true },
      { text: "Printer paper", correct: false },
      { text: "Magazine paper", correct: false },
    ],
  },
  4: {
    minigameId: "cdbc831f-dbe2-449f-9ebd-12e6c0c705d6",
    title: "Metal vs Glass Quiz",
    question: "Which material is infinitely recyclable?",
    options: [
      { text: "Aluminium", correct: true },
      { text: "Plastic", correct: false },
      { text: "Paper", correct: false },
      { text: "Rubber", correct: false },
    ],
  },
};

// ----------------------------------------------------------
// 2️⃣ Quiz Page Component
// ----------------------------------------------------------
export default function QuizPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const quizId = parseInt(id || "1");
  const quiz = quizzes[quizId] || quizzes[1];

  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);

  const insertMinigameSession = useInsertMinigameSession();

  const handleSubmit = () => {
    const selectedIndex = parseInt(selectedAnswer);
    const chosenOption = quiz.options[selectedIndex];
    const isCorrect: boolean = chosenOption?.correct;
    setIsAnswerCorrect(isCorrect);
    setShowFeedback(true);

    // Insert minigame session
    insertMinigameSession.mutate({
      minigame_id: quiz.minigameId,
      points_awarded: chosenOption?.correct ? 1 : 0,
      score: chosenOption?.correct ? 1 : 0,
    });
  };

  const resetQuiz = () => {
    setShowFeedback(false);
    setIsAnswerCorrect(null);
    setSelectedAnswer("");
  };

  return (
    <AppShell>
      <ScrollArea className="w-full h-full">
        <div className="min-h-screen w-full p-6 bg-background">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* 🔙 Back Button */}
            <div className="flex items-center mb-4">
              <Button
                variant="outline"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                onClick={() => navigate("/me/minigame")}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Minigames
              </Button>
            </div>

            {/* 🧠 Header */}·
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {quiz.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Test your recycling knowledge and earn BinGo points!
                </p>
              </div>
            </div>

            {/* 🧾 Quiz Card */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
                  Question 1 of 1
                </span>
                <p className="text-base font-medium">{quiz.question}</p>
              </div>

              {/* 📝 Options */}
              <RadioGroup
                value={selectedAnswer}
                onValueChange={setSelectedAnswer}
              >
                {quiz.options.map(
                  (opt: { text: string; correct: boolean }, idx: number) => (
                    <QuizOption
                      key={idx}
                      value={String(idx)}
                      label={opt.text}
                      isCorrect={opt.correct}
                      showFeedback={showFeedback}
                      selectedAnswer={selectedAnswer}
                      disabled={showFeedback}
                    />
                  )
                )}
              </RadioGroup>

              {/* ✅ Feedback Section */}
              {showFeedback && isAnswerCorrect && (
                <div className="bg-emerald-50 border border-emerald-400 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold mb-1 text-emerald-700">
                        ✅ Correct Answer!
                      </p>
                      <p className="text-sm text-emerald-700/80">
                        Great job — keep learning about sustainable recycling!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {showFeedback && isAnswerCorrect === false && (
                <div className="bg-red-50 border border-red-400 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold mb-1 text-red-600">
                        ❌ Incorrect Answer
                      </p>
                      <p className="text-sm text-red-700/80">
                        Don’t worry — review the materials and try again!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 🧭 Buttons */}
              <div className="flex gap-3">
                {!showFeedback ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedAnswer}
                    className={`rounded-xl text-white font-medium px-6 py-2 transition-colors
                      ${
                        !selectedAnswer
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800"
                      }`}
                  >
                    Submit Answer
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={resetQuiz}
                    className="rounded-xl border-border hover:bg-muted transition-smooth bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white focus:ring-0 focus:ring-offset-0 focus:outline-none"
                  >
                    Retry
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </AppShell>
  );
}

// ----------------------------------------------------------
// 3️⃣ Option Subcomponent
// ----------------------------------------------------------
interface QuizOptionProps {
  value: string;
  label: string;
  isCorrect: boolean;
  showFeedback: boolean;
  selectedAnswer: string;
  disabled?: boolean;
}

const QuizOption = ({
  value,
  label,
  isCorrect,
  showFeedback,
  selectedAnswer,
  disabled = false,
}: QuizOptionProps & { disabled?: boolean }) => {
  const isSelected = selectedAnswer === value;

  return (
    <Label
      htmlFor={value}
      className={`flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer
        ${
          showFeedback && isCorrect
            ? "bg-emerald-50 border-emerald-500"
            : showFeedback && isSelected && !isCorrect
            ? "bg-red-50 border-red-400"
            : !showFeedback && isSelected
            ? "bg-emerald-100 border-emerald-500 shadow-sm"
            : "bg-card border-border hover:bg-muted/40"
        }
        ${disabled ? "cursor-not-allowed" : ""}`}
    >
      <RadioGroupItem
        value={value}
        id={value}
        disabled={disabled}
        className={`border-2 ${isSelected ? "border-emerald-600" : "border-slate-300"}`}
      />
      <span
        className={`flex-1 text-sm font-medium transition-colors
          ${
            showFeedback && (isCorrect || isSelected)
              ? "text-slate-900"
              : !showFeedback && isSelected
              ? "text-slate-900"
              : "dark:text-white text-slate-700"
          }`}
      >
        {label}
      </span>
      {showFeedback && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-600" />}
      {showFeedback && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500" />}
    </Label>
  );
};
