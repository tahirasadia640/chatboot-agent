import express from "express";
import multer from "multer";
import path from "path";
import prisma from "../prisma/client.js"; // Adjust if your path differs
import { verifyToken } from "../middleware/auth.js"; // your JWT middleware

const router = express.Router();

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Save to /uploads folder
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${Date.now()}${ext}`);
  },
});

const upload = multer({ storage });

// Upload avatar route
router.post("/upload-avatar", verifyToken, upload.single("avatar"), async (req, res) => {
  try {
    const userId = req.user.id; // from JWT
    const avatarPath = `/uploads/${req.file.filename}`;

    // Save avatar path in DB
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarPath },
    });

    res.json({
      message: "Avatar uploaded successfully",
      avatar: updatedUser.avatar,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    res.status(500).json({ error: "Error uploading avatar" });
  }
});

export default router;
