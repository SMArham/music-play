const express = require("express");
const router = express.Router();
const connectDb = require("../db/config");
const musicModel = require("../model/File");
const User = require("../model/User");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const bcrypt = require("bcrypt");

const UPLOADS_DIR = path.join(__dirname, "../uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"]);
const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

/**
 * Dynamically imports music-metadata (ESM) and parses audio file metadata.
 * @param {string} filePath
 */
async function parseAudioMetadata(filePath) {
  const { parseFile } = await import("music-metadata");
  return parseFile(filePath);
}

router.use("/uploads", express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    const baseName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${baseName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE_BYTES },
  fileFilter: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const isAudioMime = typeof file.mimetype === "string" && file.mimetype.startsWith("audio/");
    if (ALLOWED_AUDIO_EXTENSIONS.has(ext) && isAudioMime) {
      return cb(null, true);
    }
    return cb(new Error("Only valid audio files (.mp3, .wav, .ogg, .m4a, .flac, .aac) are allowed"));
  },
});

router.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";
  res.header("Access-Control-Allow-Origin", allowedOrigin);
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

connectDb();

router.post("/uploadsong", (req, res) => {
  upload.single("mp3file")(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "File upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    try {
      const { path: filePath, originalname, filename } = req.file;
      const metadata = await parseAudioMetadata(filePath);
      const { artist, picture, album } = metadata.common;

      const musicSchema = new musicModel({
        audioName: filename,
        audioFileName: originalname,
        audioPath: filePath,
      });

      await musicSchema.save();

      return res.json({
        title: originalname,
        filename,
        artist: artist || "Unknown Artist",
        album: album || "unknown album",
        picture: picture && picture.length > 0 ? picture[0].data.toString("base64") : null,
      });
    } catch (error) {
      console.error("Upload error:", error);
      return res.status(500).json({ error: "Failed to process audio file" });
    }
  });
});

router.get("/getItem", async (req, res) => {
  try {
    const items = await musicModel.find();
    return res.json(items);
  } catch (error) {
    console.error("Get items error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const foundUser = await User.findOne({ email: normalizedEmail });
    if (!foundUser) {
      return res.status(403).json({ error: "Invalid Credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, foundUser.password);
    if (!isPasswordValid) {
      return res.status(403).json({ error: "Invalid Credentials" });
    }

    return res.status(200).json({
      message: "Successful Login",
      user: {
        _id: foundUser._id,
        fname: foundUser.fname,
        lname: foundUser.lname,
        email: foundUser.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/signup", async (req, res) => {
  try {
    const { fname, lname, email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Valid email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(403).json({
        error: "A user with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      fname: typeof fname === "string" ? fname.trim() : "",
      lname: typeof lname === "string" ? lname.trim() : "",
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({ message: "Account has been created!! Please Login" });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
