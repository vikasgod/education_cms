"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, FileText, Pencil, Plus, Save, X } from "lucide-react";
import AdminImageUpload from "@/components/AdminImageUpload";

type CourseForm = {
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  videoUrl: string;
  pdfUrl: string;
  category: string;
  teacherId: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "All levels";
  language: string;
  duration: string;
  learningOutcomes: string;
  topics: string;
  requirements: string;
  targetAudience: string;
  actualPrice: string;
  discountedPrice: string;
  published: boolean;
};

type CourseItem = Omit<CourseForm, "actualPrice" | "discountedPrice" | "learningOutcomes" | "topics" | "requirements" | "targetAudience"> & {
  _id: string;
  actualPrice: number;
  discountedPrice: number;
  learningOutcomes: string[];
  topics: string[];
  requirements: string[];
  targetAudience: string[];
  createdAt: string;
};
type CategoryOption = { _id: string; name: string };
type TeacherOption = { _id: string; name: string };

const emptyForm: CourseForm = {
  title: "",
  slug: "",
  description: "",
  imageUrl: "",
  videoUrl: "",
  pdfUrl: "",
  category: "",
  teacherId: "",
  level: "Beginner",
  language: "",
  duration: "",
  learningOutcomes: "",
  topics: "",
  requirements: "",
  targetAudience: "",
  actualPrice: "",
  discountedPrice: "",
  published: false,
};

function createSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminCourses() {
  const router = useRouter();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [teachers, setTeachers] = useState<TeacherOption[]>([]);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfFileName, setPdfFileName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/courses");
      const data = (await response.json()) as CourseItem[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load courses.");
      }
      setCourses(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load courses.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const response = await fetch("/api/admin/categories");
      const data = (await response.json()) as CategoryOption[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load course categories.");
      }
      setCategories(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load course categories.");
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  const loadTeachers = useCallback(async () => {
    setLoadingTeachers(true);
    try {
      const response = await fetch("/api/admin/teacher?all=true");
      const data = (await response.json()) as TeacherOption[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load teachers.");
      }
      setTeachers(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load teachers.");
    } finally {
      setLoadingTeachers(false);
    }
  }, []);

  useEffect(() => {
    void load();
    void loadCategories();
    void loadTeachers();
  }, [load, loadCategories, loadTeachers]);

  function startEdit(course: CourseItem) {
    setEditingId(course._id);
    setForm({
      title: course.title,
      slug: course.slug,
      description: course.description,
      imageUrl: course.imageUrl,
      videoUrl: course.videoUrl,
      pdfUrl: course.pdfUrl || "",
      category: course.category || "",
      teacherId: course.teacherId || "",
      level: course.level || "Beginner",
      language: course.language || "",
      duration: course.duration || "",
      learningOutcomes: (course.learningOutcomes || []).join("\n"),
      topics: (course.topics || []).join("\n"),
      requirements: (course.requirements || []).join("\n"),
      targetAudience: (course.targetAudience || []).join("\n"),
      actualPrice: String(course.actualPrice),
      discountedPrice: String(course.discountedPrice),
      published: course.published,
    });
    setPdfFileName(course.pdfUrl ? course.pdfUrl.split("/").pop() || "Uploaded PDF" : "");
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setPdfFileName("");
  }

  async function uploadPdf(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("PDF must be 10 MB or smaller.");
      return;
    }

    setUploadingPdf(true);
    setError("");
    setNotice("");
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("category", "pdf");
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Could not upload PDF.");
      setForm((current) => ({ ...current, pdfUrl: result.url! }));
      setPdfFileName(file.name);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload PDF.");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Number(form.discountedPrice) > Number(form.actualPrice)) {
      setError("Discounted price must not be higher than the original price.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    const returnToExams = !editingId && new URLSearchParams(window.location.search).get("returnTo") === "exams";
    const body = {
      ...form,
      actualPrice: Number(form.actualPrice),
      discountedPrice: Number(form.discountedPrice),
      learningOutcomes: form.learningOutcomes.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      topics: form.topics.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      requirements: form.requirements.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      targetAudience: form.targetAudience.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
    };

    try {
      const response = await fetch(
        editingId ? `/api/admin/courses/${editingId}` : "/api/admin/courses",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const result = (await response.json()) as { _id?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save course.");
      if (returnToExams) {
        router.push(`/admin/exams${result._id ? `?courseId=${encodeURIComponent(result._id)}` : ""}`);
        return;
      }
      setNotice(editingId ? "Course updated successfully." : "Course added successfully.");
      setEditingId(null);
      setForm(emptyForm);
      setPdfFileName("");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save course.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container course-admin-page">
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header className="course-admin-header">
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>COURSE MANAGEMENT</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Courses</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>Create courses and update course details or pricing.</p>
        </div>
        <div className="card course-count-card">
          <span style={{ color: "#667085", fontSize: 13 }}>All courses</span>
          <strong style={{ display: "block", fontSize: 26 }}>{courses.length}</strong>
        </div>
      </header>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className="card" style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}

      <form onSubmit={save} className="course-admin-form">
        <section className="card course-form-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit course" : "Add a course"}</h2>
              <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Update course content, links and pricing.</p>
            </div>
            {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel edit</button>}
          </div>

          <div className="course-form-grid" style={{ marginTop: 18 }}>
            <label>Course title
              <input
                required
                minLength={3}
                value={form.title}
                onChange={(event) => {
                  const title = event.target.value;
                  setForm((current) => ({
                    ...current,
                    title,
                    slug: editingId ? current.slug : createSlug(title),
                  }));
                }}
              />
            </label>
            <label>URL slug
              <input
                required
                minLength={3}
                value={form.slug}
                readOnly={!editingId}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                placeholder="course-url-slug"
              />
            </label>
            <label className="course-field-full">Description
              <textarea required minLength={10} rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </label>
            <label>Category
              <select required disabled={loadingCategories || categories.length === 0} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                <option value="">{loadingCategories ? "Loading categories..." : "Select a category"}</option>
                {categories.map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}
              </select>
              {categories.length === 0 && !loadingCategories && (
                <span style={{ display: "block", color: "#b54708", fontSize: 13, marginTop: 5 }}>
                  Add a category first from <Link href="/admin/categories" style={{ color: "#3157d5", fontWeight: 700 }}>Manage categories</Link>.
                </span>
              )}
            </label>
            <label>Teacher <span style={{ color: "#667085", fontWeight: 400 }}>(optional)</span>
              <select disabled={loadingTeachers} value={form.teacherId} onChange={(event) => setForm({ ...form, teacherId: event.target.value })}>
                <option value="">{loadingTeachers ? "Loading teachers..." : "No teacher assigned"}</option>
                {teachers.map((teacher) => <option key={teacher._id} value={teacher._id}>{teacher.name}</option>)}
              </select>
              {teachers.length === 0 && !loadingTeachers && (
                <span style={{ display: "block", color: "#b54708", fontSize: 13, marginTop: 5 }}>
                  Add a teacher first from <Link href="/admin/teacher" style={{ color: "#3157d5", fontWeight: 700 }}>Manage teachers</Link>.
                </span>
              )}
            </label>
            <label>Level
              <select required value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value as CourseForm["level"] })}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>All levels</option>
              </select>
            </label>
            <label>Language
              <input required minLength={2} value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })} placeholder="Hindi" />
            </label> 
            <label>Course duration
              <input required minLength={2} value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} placeholder="6 hours" />
            </label>
            <label>Course video URL or YouTube iframe
              <input required type="text" value={form.videoUrl} onChange={(event) => setForm({ ...form, videoUrl: event.target.value })} placeholder={'https://youtu.be/VIDEO_ID or <iframe src="..."></iframe>'} />
            </label>
            <div className="course-media-grid">
              <div className="course-thumbnail-field">
                <AdminImageUpload
                  category="course"
                  label="Course video thumbnail"
                  imageUrl={form.imageUrl}
                  onImageChange={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))}
                  onUploadingChange={setUploadingThumbnail}
                />
                {!form.imageUrl && <span className="course-required-note">Thumbnail is required.</span>}
              </div>
              <div className="admin-image-upload">
                <div style={{ marginBottom: 12 }}>
                  <strong style={{ display: "block", fontSize: 15 }}>PDF file <span style={{ color: "#667085", fontWeight: 400 }}>(optional)</span></strong>
                  <span style={{ color: "#667085", fontSize: 13 }}>PDF only · Up to 10 MB</span>
                </div>
                {form.pdfUrl ? (
                  <div className="course-pdf-preview">
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <FileText size={24} color="#3157d5" />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: "block", maxWidth: 520, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pdfFileName || "Uploaded PDF"}</strong>
                        <span style={{ color: "#667085", fontSize: 12 }}>PDF uploaded</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <label className="btn secondary" style={{ cursor: uploadingPdf ? "wait" : "pointer", margin: 0 }}>
                        {uploadingPdf ? "Uploading..." : "Replace PDF"}
                        <input type="file" accept=".pdf,application/pdf" onChange={uploadPdf} disabled={uploadingPdf} aria-label="Replace course PDF" style={{ display: "none" }} />
                      </label>
                      <button type="button" className="btn secondary" onClick={() => { setForm((current) => ({ ...current, pdfUrl: "" })); setPdfFileName(""); }} disabled={uploadingPdf} style={{ color: "#b42318" }}>
                        <X size={16} /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="admin-image-upload-dropzone">
                    <FileText size={26} />
                    <strong>{uploadingPdf ? "Uploading PDF..." : "Upload PDF file"}</strong>
                    <span style={{ color: "#667085", fontSize: 13 }}>Choose a PDF document</span>
                    <input type="file" accept=".pdf,application/pdf" onChange={uploadPdf} disabled={uploadingPdf} aria-label="Upload course PDF" style={{ display: "none" }} />
                  </label>
                )}
              </div>
            </div>
            <label className="course-field-full">Learning outcomes <span style={{ color: "#667085", fontWeight: 400 }}>(one per line)</span>
              <textarea required rows={3} value={form.learningOutcomes} onChange={(event) => setForm({ ...form, learningOutcomes: event.target.value })} placeholder={"Build responsive pages\nDeploy a production website"} />
            </label>
            <label className="course-field-full">Topics covered <span style={{ color: "#667085", fontWeight: 400 }}>(one per line)</span>
              <textarea required rows={4} value={form.topics} onChange={(event) => setForm({ ...form, topics: event.target.value })} placeholder={"HTML basics\nCSS layouts\nResponsive design"} />
            </label>
            <label className="course-field-full">Prerequisites <span style={{ color: "#667085", fontWeight: 400 }}>(optional, one per line)</span>
              <textarea rows={2} value={form.requirements} onChange={(event) => setForm({ ...form, requirements: event.target.value })} />
            </label>
            <label className="course-field-full">Who this course is for <span style={{ color: "#667085", fontWeight: 400 }}>(optional, one per line)</span>
              <textarea rows={2} value={form.targetAudience} onChange={(event) => setForm({ ...form, targetAudience: event.target.value })} />
            </label>
          </div>
        </section>
        <section className="card course-form-section course-pricing-section">
          <h2 style={{ margin: 0, fontSize: 22 }}>Pricing</h2>
          <p style={{ color: "#667085", margin: "5px 0 10px", fontSize: 14 }}>Set the original price and the price students pay.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label>Original price (₹)
              <input required type="number" min="0" step="0.01" value={form.actualPrice} onChange={(event) => setForm({ ...form, actualPrice: event.target.value })} />
            </label>
            <label>Discounted price (₹)
              <input required type="number" min="0" step="0.01" value={form.discountedPrice} onChange={(event) => setForm({ ...form, discountedPrice: event.target.value })} />
            </label>
          </div>
          <p style={{ color: "#667085", fontSize: 13, margin: "0 0 12px" }}>Discounted price must not be higher than the original price.</p>
          <label style={{ display: "flex", alignItems: "center", gap: 9, margin: "4px 0 18px" }}>
            <input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} style={{ width: 17, height: 17, margin: 0 }} />
            Publish course on the website
          </label>
          <button className="btn" disabled={saving || uploadingThumbnail || uploadingPdf || !form.imageUrl}>
            {saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Add course</>}
          </button>
        </section>
      </form>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 24, margin: 0 }}>All courses</h2>
          <span style={{ color: "#667085", fontSize: 14 }}>Newest first</span>
        </div>
        {loading ? <div className="card">Loading courses...</div> : courses.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 38 }}>
            <BookOpen size={30} color="#3157d5" style={{ margin: "0 auto" }} />
            <h3>No courses yet</h3>
            <p style={{ color: "#667085" }}>Courses you add will appear here.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 780 }}>
                <thead style={{ background: "#f8fafc", color: "#667085", fontSize: 12, textTransform: "uppercase" }}>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Course</th>
                    <th style={{ padding: "13px 16px" }}>Slug</th>
                    <th style={{ padding: "13px 16px" }}>Pricing</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 260 }}>
                          <img src={course.imageUrl} alt="" style={{ width: 54, height: 54, objectFit: "cover", borderRadius: 9, border: "1px solid #e7ebf2" }} />
                          <div>
                            <strong style={{ display: "block", color: "#172033" }}>{course.title}</strong>
                            <span style={{ display: "block", maxWidth: 330, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#667085", fontSize: 13, marginTop: 4 }}>{course.description}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>{course.slug}</td>
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                        <strong>₹{course.discountedPrice}</strong>
                        {course.actualPrice !== course.discountedPrice && <span style={{ display: "block", color: "#667085", textDecoration: "line-through", fontSize: 13 }}>₹{course.actualPrice}</span>}
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: course.published ? "#ecfdf3" : "#f2f4f7", color: course.published ? "#067647" : "#475467", fontSize: 12, fontWeight: 700 }}>
                          {course.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 7 }}>
                          <button type="button" aria-label={`Edit ${course.title}`} title="Edit course" onClick={() => startEdit(course)} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #dce2ed", borderRadius: 9, color: "#475467", cursor: "pointer" }}>
                            <Pencil size={17} />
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
