"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { ClipboardList, Pencil, Plus, Save, Trash2 } from "lucide-react";

type CourseOption = { _id: string; title: string };
type ExamQuestion = { question: string; options: string[]; correctIndex: number };
type CourseExam = { courseId: string; questions: ExamQuestion[] };
type SavedExam = {
  _id: string;
  courseId: string;
  courseTitle: string;
  questionCount: number;
  active: boolean;
  updatedAt: string;
};

function blankQuestions(): ExamQuestion[] {
  return Array.from({ length: 10 }, () => ({ question: "", options: ["", "", "", ""], correctIndex: 0 }));
}

export default function AdminExams() {
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [courseId, setCourseId] = useState("");
  const [questions, setQuestions] = useState<ExamQuestion[]>(blankQuestions);
  const [savedExams, setSavedExams] = useState<SavedExam[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingExam, setLoadingExam] = useState(false);
  const [loadingSavedExams, setLoadingSavedExams] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingExamId, setDeletingExamId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSavedExams = useCallback(async () => {
    setLoadingSavedExams(true);
    setError("");
    try {
      const response = await fetch("/api/admin/exams");
      const data = (await response.json()) as SavedExam[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load saved exams.");
      }
      setSavedExams(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load saved exams.");
    } finally {
      setLoadingSavedExams(false);
    }
  }, []);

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
        const requestedCourseId = new URLSearchParams(window.location.search).get("courseId");
        const selectedCourse = data.find((course) => course._id === requestedCourseId) || data[0];
        if (selectedCourse) setCourseId(selectedCourse._id);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load courses.");
      } finally {
        setLoadingCourses(false);
      }
    }
    void loadCourses();
  }, []);

  useEffect(() => {
    void loadSavedExams();
  }, [loadSavedExams]);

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
    const isUpdating = savedExams.some((exam) => exam.courseId === courseId);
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
      setNotice(isUpdating ? "The exam was updated for this course." : "The 10-question exam was saved for this course.");
      await loadSavedExams();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save exam.");
    } finally {
      setSaving(false);
    }
  }

  async function editExam(exam: SavedExam) {
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (courseId === exam.courseId) {
      await loadExam(exam.courseId);
    } else {
      setCourseId(exam.courseId);
    }
  }

  async function deleteExam(exam: SavedExam) {
    if (!window.confirm(`Delete the exam for "${exam.courseTitle}"? Students will no longer be able to start or complete it. Existing attempt records will remain.`)) return;
    setDeletingExamId(exam._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/exams?examId=${encodeURIComponent(exam._id)}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete exam.");
      setNotice(`Exam for "${exam.courseTitle}" was deleted.`);
      if (courseId === exam.courseId) setQuestions(blankQuestions());
      await loadSavedExams();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete exam.");
    } finally {
      setDeletingExamId(null);
    }
  }

  const selectedCourseHasExam = savedExams.some((exam) => exam.courseId === courseId);

  return (
    <main className="container" style={{ maxWidth: 1000, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap", margin: "22px 0 24px" }}>
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>ASSESSMENT MANAGEMENT</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Course exams</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>Create exactly 10 multiple-choice questions for each course. Select the correct answer for every question.</p>
        </div>
        <Link className="btn" href="/admin/courses?returnTo=exams"><Plus size={17} /> Add course</Link>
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
        <div className="card" style={{ marginTop: 16 }}>
          <p>Create a course before adding its exam.</p>
          <Link className="btn" href="/admin/courses?returnTo=exams"><Plus size={17} /> Add course</Link>
        </div>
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
            <Save size={17} /> {saving ? "Saving..." : selectedCourseHasExam ? "Update exam" : "Save 10-question exam"}
          </button>
        </div>
      )}

      <section style={{ marginTop: 34 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: 24, margin: 0 }}>Saved exams</h2>
            <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Review, edit, or remove course exams.</p>
          </div>
          <span className="card" style={{ padding: "8px 14px", color: "#667085", fontSize: 13 }}>{savedExams.length} total</span>
        </div>
        {loadingSavedExams ? <div className="card">Loading saved exams...</div> : savedExams.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 32 }}>
            <ClipboardList size={28} color="#3157d5" style={{ margin: "0 auto" }} />
            <p style={{ color: "#667085", marginBottom: 0 }}>No course exams have been saved yet.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 650 }}>
                <thead style={{ background: "#f8fafc", color: "#667085", fontSize: 12, textTransform: "uppercase" }}>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Course</th>
                    <th style={{ padding: "13px 16px" }}>Questions</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                    <th style={{ padding: "13px 16px" }}>Last updated</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedExams.map((exam) => (
                    <tr key={exam._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "13px 16px", fontWeight: 700 }}>{exam.courseTitle}</td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>{exam.questionCount}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: exam.active ? "#ecfdf3" : "#f2f4f7", color: exam.active ? "#067647" : "#475467", fontSize: 12, fontWeight: 700 }}>
                          {exam.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#667085", whiteSpace: "nowrap" }}>
                        {new Date(exam.updatedAt).toLocaleDateString("en-IN")}
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 7 }}>
                          <button type="button" className="btn secondary" onClick={() => void editExam(exam)} aria-label={`Edit exam for ${exam.courseTitle}`} title="Edit exam" style={{ padding: "9px 11px" }}>
                            <Pencil size={16} /> Edit
                          </button>
                          <button type="button" className="btn secondary" onClick={() => void deleteExam(exam)} disabled={deletingExamId === exam._id} aria-label={`Delete exam for ${exam.courseTitle}`} title="Delete exam" style={{ padding: "9px 11px", color: "#b42318" }}>
                            <Trash2 size={16} /> {deletingExamId === exam._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
