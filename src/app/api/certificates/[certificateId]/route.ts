import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Certificate } from "@/models/Certificate";
import { ExamAttempt } from "@/models/ExamAttempt";
import { Exam } from "@/models/Exam";
import { User } from "@/models/User";
import { Course } from "@/models/Course";

type RouteContext = { params: Promise<{ certificateId: string }> };
type CertificateRecord = {
  attemptId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  certificateNo: string;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const userSession = await requireUser();
    const { certificateId } = await params;
    if (!mongoose.isValidObjectId(certificateId)) {
      return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
    }

    await connectDB();
    const certificate = await Certificate.findOne({ _id: certificateId, userId: userSession.id }).lean<CertificateRecord>();
    if (!certificate) return NextResponse.json({ error: "Certificate not found" }, { status: 404 });

    const attempt = await ExamAttempt.findOne({
      _id: certificate.attemptId,
      userId: userSession.id,
      status: "completed",
      passed: true,
    }).select("score total examId").lean<{ score: number; total: number; examId: mongoose.Types.ObjectId }>();
    const exam = attempt ? await Exam.findOne({ _id: attempt.examId, courseId: certificate.courseId }).select("_id").lean() : null;
    if (!attempt || !exam || attempt.total < 1 || attempt.score / attempt.total < 0.7) {
      return NextResponse.json({ error: "Certificate requires a passing score of at least 70%" }, { status: 403 });
    }

    const [student, course] = await Promise.all([
      User.findById(userSession.id).select("name").lean<{ name: string }>(),
      Course.findById(certificate.courseId).select("title").lean<{ title: string }>(),
    ]);
    if (!student || !course) return NextResponse.json({ error: "Certificate details unavailable" }, { status: 404 });

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([842, 595]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    page.drawRectangle({ x: 25, y: 25, width: 792, height: 545, borderWidth: 3, borderColor: rgb(0.19, 0.34, 0.84) });
    page.drawText("CERTIFICATE OF COMPLETION", { x: 185, y: 450, size: 30, font: bold, color: rgb(0.08, 0.13, 0.24) });
    page.drawText("This certificate is proudly presented to", { x: 260, y: 385, size: 16, font });
    page.drawText(student.name, { x: 260, y: 330, size: 32, font: bold, color: rgb(0.19, 0.34, 0.84) });
    page.drawText("For successfully completing", { x: 300, y: 275, size: 15, font });
    page.drawText(course.title, { x: 240, y: 235, size: 22, font: bold });
    page.drawText(`Certificate ID: ${certificate.certificateNo}`, { x: 300, y: 100, size: 11, font });

    const bytes = await pdf.save();
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificate-${certificate.certificateNo}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Certificate error";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
