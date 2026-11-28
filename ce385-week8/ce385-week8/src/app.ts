
import express from "express";
import { z } from "zod";
import { prisma } from "./lib/prisma.js";

export const app = express();

app.use(express.json());

// ตรวจสอบรูปแบบข้อมูลนักศึกษา
const studentSchema = z.object({
  code: z.string().min(1).max(10),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  score: z.number().int().min(0).optional(),
  active: z.boolean().optional()
});

// หน้าแรก
app.get("/", (_req, res) => {
  res.json({
    message: "Welcome to Student REST API"
  });
});

// ตรวจสอบสถานะ API
app.get("/health", (_req, res) => {
  res.json({
    status: "ok"
  });
});

// แสดงรายชื่อนักศึกษา
app.get("/api/v1/students", async (_req, res, next) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json({
      data: students
    });
  } catch (error) {
    next(error);
  }
});

// เพิ่มข้อมูลนักศึกษา
app.post("/api/v1/students", async (req, res, next) => {
  try {
    const validation = studentSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        message: "ข้อมูลไม่ถูกต้อง",
        errors: validation.error.issues
      });
      return;
    }

    const student = await prisma.student.create({
      data: validation.data
    });

    res.status(201).json({
      message: "สร้างข้อมูลนักศึกษาสำเร็จ",
      data: student
    });
  } catch (error) {
    next(error);
  }
});

// แก้ไขข้อมูลนักศึกษาตาม ID
app.put("/api/v1/students/:id", async (req, res, next) => {
  try {
    const student = await prisma.student.update({
      where: {
        id: req.params.id
      },
      data: req.body
    });

    res.json({
      message: "แก้ไขข้อมูลนักศึกษาสำเร็จ",
      data: student
    });
  } catch (error) {
    next(error);
  }
});


 // ลบข้อมูลนักศึกษาตาม ID
app.delete("/api/v1/students/:id", async (req, res, next) => {
  try {
    const id = req.params.id;

    const existingStudent = await prisma.student.findUnique({
      where: { id }
    });

    if (!existingStudent) {
      res.status(404).json({
        message: "ไม่พบข้อมูลนักศึกษา"
      });
      return;
    }

    await prisma.student.delete({
      where: { id }
    });

    res.status(200).json({
      message: "ลบข้อมูลนักศึกษาสำเร็จ"
    });
  } catch (error) {
    next(error);
  }
});
