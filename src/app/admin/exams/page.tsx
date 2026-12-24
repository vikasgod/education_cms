"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { Save } from "lucide-react";

type CourseOption = { _id: string; title: string };
type ExamQuestion = { question: string; options: string[]; correctIndex: number };
type CourseExam = { courseId: string; questions: ExamQuestion[] };

function blankQuestions(): ExamQuestion[] {
  return Array.from({ length: 10 }, () => ({ question: "", options: ["", "", "", ""], correctIndex: 0 }));
}

export default function AdminExams() {
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [courseId, setCourseId] = useState("");
  const [questions, setQuestions] = useState<ExamQuestion[]>(blankQuestions);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingExam, setLoadingExam] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadExam = useCallback(async (selectedCourseId: string) => {
    if (!selectedCourseId) return;
    setLoadingExam(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/exams?courseId=${encodeURIComponent(selectedCourseId)}`);
      const data = (await response.json()) as CourseExam & { error?: string };
      if (response.status === 404) {
        setQuestions(blankQuestions());
        return;
      }
      if (!response.ok) throw new Error(data.error || "Could not load this course exam.");
      const loadedQuestions = data.questions.slice(0, 10);
      const defaults = blankQuestions();
      setQuestions(Array.from({ length: 10 }, (_, index) => {
        const question = loadedQuestions[index];
        return question
          ? { question: question.question, options: [...question.options], correctIndex: question.correctIndex }
          : defaults[index];
      }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load this course exam.");
    } finally {
      setLoadingExam(false);
    }
  }, []);

  useEffect(() => {
    async function loadCourses() {
      try {
        const response = await fetch("/api/admin/courses");
        const data = (await response.json()) as CourseOption[] | { error?: string };
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load courses.");
        }
        setCourses(data);
        if (data[0]) setCourseId(data[0]._id);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load courses.");
      } finally {
        setLoadingCourses(false);
      }
    }
    void loadCourses();
  }, []);

  useEffect(() => {
    if (courseId) void loadExam(courseId);
  }, [courseId, loadExam]);

  function updateQuestion(index: number, patch: Partial<ExamQuestion>) {
    setQuestions((current) => current.map((question, questionIndex) =>
      questionIndex === index ? { ...question, ...patch } : question,
    ));
  }

  function updateOption(questionIndex: number, optionIndex: number, event: ChangeEvent<HTMLInputElement>) {
    const question = questions[questionIndex];
    const options = [...question.options];
    options[optionIndex] = event.target.value;
    updateQuestion(questionIndex, { options });
  }

  async function saveExam() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, questions, active: true }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save exam.");
      setNotice("The 10-question exam was saved for this course.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save exam.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 1000, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ margin: "22px 0 24px" }}>
        <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>ASSESSMENT MANAGEMENT</p>
        <h1 style={{ fontSize: 36, margin: 0 }}>Course exams</h1>
        <p style={{ color: "#667085" }}>Create exactly 10 multiple-choice questions for each course. Select the correct answer for every question.</p>
      </header>

      {(error || notice) && <p role={error ? "alert" : "status"} className="card" style={{ color: error ? "#b42318" : "#067647" }}>{error || notice}</p>}

      <section className="card">
        <label>Course
          <select value={courseId} disabled={loadingCourses || courses.length === 0} onChange={(event) => setCourseId(event.target.value)}>
            {courses.length === 0 && <option value="">No courses available</option>}
            {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
          </select>
        </label>
      </section>

      {loadingCourses ? <div className="card" style={{ marginTop: 16 }}>Loading courses...</div> : courses.length === 0 ? (
        <div className="card" style={{ marginTop: 16 }}>Create a course before adding its exam.</div>
      ) : loadingExam ? (
        <div className="card" style={{ marginTop: 16 }}>Loading exam...</div>
      ) : (
        <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
          {questions.map((question, questionIndex) => (
            <section className="card" key={questionIndex}>
              <h2 style={{ marginTop: 0 }}>Question {questionIndex + 1}</h2>
              <label>Question
                <textarea required minLength={5} rows={2} value={question.question} onChange={(event) => updateQuestion(questionIndex, { question: event.target.value })} />
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" style={{ marginTop: 12 }}>
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex}>
                    <span>Option {optionIndex + 1}</span>
                    <input required value={option} onChange={(event) => updateOption(questionIndex, optionIndex, event)} />
                    <span style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6, color: "#475467", fontSize: 13 }}>
                      <input
                        type="radio"
                        name={`correct-${questionIndex}`}
                        checked={question.correctIndex === optionIndex}
                        onChange={() => updateQuestion(questionIndex, { correctIndex: optionIndex })}
                        style={{ width: 16, height: 16, margin: 0 }}
                      />
                      Correct answer
                    </span>
                  </label>
                ))}
              </div>
            </section>
          ))}
          <button type="button" className="btn" disabled={saving} onClick={() => void saveExam()}>
            <Save size={17} /> {saving ? "Saving..." : "Save 10-question exam"}
          </button>
        </div>
      )}
    </main>
  );
}
