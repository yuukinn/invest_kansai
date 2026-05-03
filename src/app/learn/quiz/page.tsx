"use client";

import { useState, useCallback, useMemo } from "react";
import { quizQuestions } from "@/lib/data";
import { getQuizProgress, saveQuizProgress } from "@/lib/storage";
import Link from "next/link";

type Mode = "menu" | "quiz" | "result";

export default function QuizPage() {
  const [mode, setMode] = useState<Mode>("menu");
  const [questions, setQuestions] = useState(quizQuestions);
  const [current, setCurrent] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [reviewOnly, setReviewOnly] = useState(false);

  const progress = useMemo(() => getQuizProgress(), []);

  const startQuiz = useCallback((review: boolean) => {
    setReviewOnly(review);
    let pool = [...quizQuestions];
    if (review && progress.wrongQuestionIds.length > 0) {
      pool = pool.filter((q) => progress.wrongQuestionIds.includes(q.id));
    }
    // シャッフル
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setQuestions(pool.slice(0, 10));
    setCurrent(0);
    setSelectedIdx(null);
    setCorrect(0);
    setAnswered(0);
    setMode("quiz");
  }, [progress]);

  function handleAnswer(idx: number) {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const isCorrect = idx === questions[current].correctIndex;
    if (isCorrect) setCorrect((c) => c + 1);
    setAnswered((a) => a + 1);

    // 進捗保存
    const p = getQuizProgress();
    p.totalAnswered += 1;
    if (isCorrect) {
      p.correctCount += 1;
      p.wrongQuestionIds = p.wrongQuestionIds.filter((id) => id !== questions[current].id);
    } else {
      if (!p.wrongQuestionIds.includes(questions[current].id)) {
        p.wrongQuestionIds.push(questions[current].id);
      }
    }
    saveQuizProgress(p);
  }

  function next() {
    if (current + 1 >= questions.length) {
      setMode("result");
    } else {
      setCurrent((c) => c + 1);
      setSelectedIdx(null);
    }
  }

  if (mode === "menu") {
    return (
      <div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold tracking-tight">クイズ</h2>
          <Link href="/learn/glossary" className="text-blue-500 text-sm hover:underline">← 用語辞書</Link>
        </div>
        <p className="text-gray-400 text-sm mb-8">株の知識をクイズで確認しよう</p>

        {progress.totalAnswered > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6 text-center">
            <p className="text-sm text-gray-400 mb-1">これまでの成績</p>
            <p className="text-2xl font-bold">{progress.correctCount} / {progress.totalAnswered} 正解</p>
            <p className="text-sm text-gray-400">正答率 {(progress.correctCount / progress.totalAnswered * 100).toFixed(0)}%</p>
          </div>
        )}

        <div className="space-y-3">
          <button onClick={() => startQuiz(false)} className="w-full bg-blue-500 text-white rounded-2xl py-4 font-medium hover:bg-blue-600 transition text-lg">
            ランダム10問に挑戦
          </button>
          {progress.wrongQuestionIds.length > 0 && (
            <button onClick={() => startQuiz(true)} className="w-full bg-white text-blue-500 border border-blue-200 rounded-2xl py-4 font-medium hover:bg-blue-50 transition">
              間違えた問題を復習（{progress.wrongQuestionIds.length}問）
            </button>
          )}
        </div>
      </div>
    );
  }

  if (mode === "result") {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-6 tracking-tight">結果</h2>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
          <p className="text-5xl font-bold mb-2">{correct} / {answered}</p>
          <p className="text-gray-400 mb-6">正答率 {(correct / answered * 100).toFixed(0)}%</p>
          <div className="space-y-3">
            <button onClick={() => startQuiz(reviewOnly)} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition">もう一度</button>
            <button onClick={() => setMode("menu")} className="w-full text-gray-500 hover:text-gray-700 transition py-2">メニューに戻る</button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const isAnswered = selectedIdx !== null;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-gray-400">問題 {current + 1} / {questions.length}</p>
        <p className="text-sm text-gray-400">{correct}問正解</p>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <p className="text-lg font-semibold mb-6">{q.question}</p>
        <ul className="space-y-3">
          {q.choices.map((choice, i) => {
            let style = "bg-gray-50 border-gray-200 text-gray-700";
            if (isAnswered) {
              if (i === q.correctIndex) style = "bg-green-50 border-green-300 text-green-700";
              else if (i === selectedIdx) style = "bg-red-50 border-red-300 text-red-600";
            }
            return (
              <li key={i}>
                <button
                  onClick={() => handleAnswer(i)}
                  disabled={isAnswered}
                  className={`w-full text-left rounded-xl border px-4 py-3 transition ${style} ${!isAnswered ? "hover:bg-blue-50 hover:border-blue-200" : ""}`}
                >
                  {choice}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {isAnswered && (
        <button onClick={next} className="w-full bg-blue-500 text-white rounded-xl py-3 font-medium hover:bg-blue-600 transition">
          {current + 1 >= questions.length ? "結果を見る" : "次の問題"}
        </button>
      )}
    </div>
  );
}
