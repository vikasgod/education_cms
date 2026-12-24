"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import CourseVideoPlayer from "@/components/CourseVideoPlayer";

type ExamQuestion = {
  question: string;
  options: string[];
  correctIndex?: number;
  selectedIndex?: number;
};

type AttemptState = {
  id: string;
  status: "in_progress" | "completed";
  expiresAt: string | null;
  answers: number[];
  score: number | null;
  total: number;
  passed: boolean;
  certificateId: string | null;
};

type ExamState = {
  examId: string;
  questions: ExamQuestion[];
  attempt: AttemptState | null;
};

export default function CourseStudyFlow({
  courseId,
  title,
  videoId,
  posterUrl,
  pdfUrl,
  examId,
  initiallyComplete,
  initialReview,
}: {
  courseId: string;
  title: string;
  videoId: string | null;
  posterUrl: string;
  pdfUrl?: string;
  examId: string | null;
  initiallyComplete: boolean;
  initialReview: { rating: number; comment: string } | null;
}) {
  const [videoComplete, setVideoComplete] = useState(initiallyComplete);
  const [pdfReviewed, setPdfReviewed] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [exam, setExam] = useState<ExamState | null>(null);
  const [loadingExam, setLoadingExam] = useState(false);
  const [startingExam, setStartingExam] = useState(false);
  const [submittingExam, setSubmittingExam] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [error, setError] = useState("");
  const [reviewRating, setReviewRating] = useState(initialReview?.rating ?? 5);
  const [reviewComment, setReviewComment] = useState(initialReview?.comment ?? "");
  const [hasReview, setHasReview] = useState(Boolean(initialReview));
  const [savingReview, setSavingReview] = useState(false);
  const [reviewNotice, setReviewNotice] = useState("");
  const [reviewError, setReviewError] = useState("");
  const answerSaveQueue = useRef<Promise<void>>(Promise.resolve());
  const submittingRef = useRef(false);

  const loadExam = useCallback(async () => {
    if (!examId) return;
    setLoadingExam(true);
    setError("");
    try {
      const response = await fetch(`/api/exams/${examId}`);
      const result = (await response.json()) as ExamState & { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not load the course exam.");
      setExam(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load the course exam.");
    } finally {
      setLoadingExam(false);
    }
  }, [examId]);

  useEffect(() => {
    if (videoComplete && examId) void loadExam();
  }, [videoComplete, examId, loadExam]);

  async function markVideoComplete() {
    setSavingProgress(true);
    setError("");
    try {
      const response = await fetch("/api/progress/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save video progress.");
      setVideoComplete(true);
    } catch (progressError) {
      setError(progressError instanceof Error ? progressError.message : "Could not save video progress.");
    } finally {
      setSavingProgress(false);
    }
  }

  async function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingReview(true);
    setReviewError("");
    setReviewNotice("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, rating: reviewRating, comment: reviewComment }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save your review.");
      setHasReview(true);
      setReviewNotice("Your review has been saved. Thank you for sharing your experience!");
    } catch (saveError) {
      setReviewError(saveError instanceof Error ? saveError.message : "Could not save your review.");
    } finally {
      setSavingReview(false);
    }
  }

  async function startExam() {
    if (!examId) return;
    setStartingExam(true);
    setError("");
    try {
      const response = await fetch("/api/exams/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId }),
      });
      const result = (await response.json()) as ExamState & { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not start the exam.");
      setExam(result);
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : "Could not start the exam.");
    } finally {
      setStartingExam(false);
    }
  }

  const submitExam = useCallback(async () => {
    const attemptId = exam?.attempt?.id;
    if (!attemptId || submittingRef.current) return;
    submittingRef.current = true;
    setSubmittingExam(true);
    setError("");
    try {
      await answerSaveQueue.current;
      const response = await fetch("/api/exams/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId }),
      });
      const result = (await response.json()) as ExamState & { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not submit the exam.");
      setExam(result);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit the exam.");
      submittingRef.current = false;
    } finally {
      setSubmittingExam(false);
    }
  }, [exam?.attempt?.id]);

  useEffect(() => {
    const attempt = exam?.attempt;
    const expiresAt = attempt?.expiresAt;
    if (attempt?.status !== "in_progress" || !expiresAt) return;
    const expiresAtMs = new Date(expiresAt).getTime();
    function updateCountdown() {
      const seconds = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setRemainingSeconds(seconds);
      if (seconds === 0) void submitExam();
    }
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 500);
    return () => window.clearInterval(timer);
  }, [exam?.attempt?.status, exam?.attempt?.expiresAt, submitExam]);

  function saveAnswer(questionIndex: number, answerIndex: number) {
    if (!exam?.attempt || exam.attempt.status !== "in_progress") return;
    setExam((current) => current && current.attempt ? {
      ...current,
      attempt: {
        ...current.attempt,
        answers: current.attempt.answers.map((answer, index) => index === questionIndex ? answerIndex : answer),
      },
    } : current);

    answerSaveQueue.current = answerSaveQueue.current.then(async () => {
      const response = await fetch("/api/exams/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: exam.attempt?.id, questionIndex, answerIndex }),
      });
      const result = (await response.json()) as ExamState & { error?: string };
      if (response.status === 409 && result.attempt?.status === "completed") {
        setExam(result);
        return;
      }
      if (!response.ok) throw new Error(result.error || "Could not save your answer.");
    }).catch((saveError: unknown) => {
      setError(saveError instanceof Error ? saveError.message : "Could not save your answer.");
    });
  }

  const attempt = exam?.attempt;
  const isCompleted = attempt?.status === "completed";
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = String(remainingSeconds % 60).padStart(2, "0");

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Course video</h2>
        <p style={{ color: "#667085" }}>Watch the video to unlock the revision PDF and course test.</p>
        <CourseVideoPlayer
          videoId={videoId}
          title={title}
          posterUrl={posterUrl}
          isSample={!videoId}
          onVideoEnded={videoId ? markVideoComplete : undefined}
        />
        {videoComplete ? (
          <p role="status" style={{ color: "#067647", marginBottom: 0 }}>Video completed. Your study material and exam are unlocked.</p>
        ) : (
          <p style={{ color: "#667085", marginBottom: 0 }}>This course step unlocks when the video player reports that playback has ended.</p>
        )}
        {savingProgress && <p role="status">Saving video progress...</p>}
      </section>

      {videoComplete && (
        <section className="card" style={{ padding: 24 }}>
          <h2 style={{ marginTop: 0 }}>Review this course</h2>
          <p style={{ color: "#667085" }}>Share your feedback with students considering this course.</p>
          {reviewError && <p role="alert" style={{ color: "#b42318" }}>{reviewError}</p>}
          {reviewNotice && <p role="status" style={{ color: "#067647" }}>{reviewNotice}</p>}
          <form onSubmit={saveReview}>
            <label>Rating
              <select value={reviewRating} onChange={(event) => setReviewRating(Number(event.target.value))}>
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? "star" : "stars"}</option>)}
              </select>
            </label>
            <label>Your review
              <textarea required minLength={5} maxLength={1000} rows={4} value={reviewComment} onChange={(event) => setReviewComment(event.target.value)} placeholder="What did you think of this course?" />
            </label>
            <button type="submit" className="btn" disabled={savingReview}>
              {savingReview ? "Saving review..." : hasReview ? "Update review" : "Submit review"}
            </button>
          </form>
        </section>
      )}

      {videoComplete && (
        <section className="card" style={{ padding: 24 }}>
          <h2 style={{ marginTop: 0 }}>Revision PDF</h2>
          {pdfUrl ? (
            <a href={pdfUrl} download style={{ color: "#3157d5", fontWeight: 700 }}>Download study PDF →</a>
          ) : (
            <p>The course PDF will be added by the administrator.</p>
          )}
          <p style={{ color: "#667085", marginBottom: 0 }}>Review the material before starting the 10-question, 5-minute test.</p>
          {pdfUrl && (
            <label style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 14 }}>
              <input type="checkbox" checked={pdfReviewed} onChange={(event) => setPdfReviewed(event.target.checked)} style={{ width: 17, height: 17, margin: 0 }} />
              I have downloaded and reviewed the PDF
            </label>
          )}
        </section>
      )}

      {videoComplete && (
        <section className="card" style={{ padding: 24 }}>
          <h2 style={{ marginTop: 0 }}>Course test</h2>
          {pdfUrl && !pdfReviewed ? (
            <p>Download and review the revision PDF, then confirm above to unlock the test.</p>
          ) : <>
          {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
          {!examId ? (
            <p>The course exam has not been added yet.</p>
          ) : loadingExam ? (
            <p>Loading exam...</p>
          ) : !exam ? (
            <button type="button" className="btn" onClick={() => void loadExam()}>Load course test</button>
          ) : isCompleted ? (
            <>
              <p style={{ fontSize: 18, fontWeight: 700 }}>
                Result: {attempt.score}/{attempt.total} ({Math.round((Number(attempt.score) / attempt.total) * 100)}%)
              </p>
              <p style={{ color: attempt.passed ? "#067647" : "#b42318", fontWeight: 700 }}>
                {attempt.passed ? "Passed — you scored at least 70%." : "Not passed — this exam allows one attempt."}
              </p>
              {attempt.passed && attempt.certificateId && (
                <a className="btn" href={`/api/certificates/${attempt.certificateId}`}>Download certificate</a>
              )}
              <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
                {exam.questions.map((question, index) => (
                  <article key={index} style={{ borderTop: "1px solid #e4e7ec", paddingTop: 12 }}>
                    <strong>{index + 1}. {question.question}</strong>
                    <p style={{ margin: "8px 0 0", color: question.selectedIndex === question.correctIndex ? "#067647" : "#b42318" }}>
                      Your answer: {question.selectedIndex === undefined || question.selectedIndex < 0 ? "Not answered" : question.options[question.selectedIndex]}
                    </p>
                    <p style={{ margin: "4px 0 0", color: "#067647" }}>Correct answer: {question.options[question.correctIndex ?? -1]}</p>
                  </article>
                ))}
              </div>
            </>
          ) : attempt?.status === "in_progress" ? (
            <>
              <p role="timer" aria-live="polite" style={{ color: remainingSeconds <= 30 ? "#b42318" : "#3157d5", fontSize: 20, fontWeight: 800 }}>
                Time remaining: {minutes}:{seconds}
              </p>
              <div style={{ display: "grid", gap: 18 }}>
                {exam.questions.map((question, questionIndex) => (
                  <fieldset key={questionIndex} style={{ border: "1px solid #e4e7ec", borderRadius: 10, padding: 16 }}>
                    <legend style={{ padding: "0 6px", fontWeight: 700 }}>{questionIndex + 1}. {question.question}</legend>
                    {question.options.map((option, optionIndex) => (
                      <label key={optionIndex} style={{ display: "flex", gap: 9, alignItems: "center", margin: "10px 0" }}>
                        <input
                          type="radio"
                          name={`answer-${questionIndex}`}
                          checked={attempt.answers[questionIndex] === optionIndex}
                          onChange={() => saveAnswer(questionIndex, optionIndex)}
                          disabled={submittingExam || remainingSeconds === 0}
                        />
                        {option}
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
              <button type="button" className="btn" disabled={submittingExam} onClick={() => void submitExam()}>
                {submittingExam ? "Submitting..." : "Submit test"}
              </button>
            </>
          ) : (
            <>
              <p>This test contains 10 multiple-choice questions and has a 5-minute time limit. Only one attempt is allowed.</p>
              <button type="button" className="btn" disabled={startingExam} onClick={() => void startExam()}>
                {startingExam ? "Starting..." : "Start 5-minute test"}
              </button>
            </>
          )}
          </>}
        </section>
      )}
    </div>
  );
}
