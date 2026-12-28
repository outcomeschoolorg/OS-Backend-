

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

const app = express();
app.use(cors());
app.use(express.json());


cloudinary.config({
  api_key: process.env.C_API_KEY,
  cloud_name: process.env.C_CLOUD_NAME,
  api_secret: process.env.C_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "outcome school", 
    format: async (req, file) => {
      const ext = file.mimetype.split("/")[1]; 
      return ["jpeg", "png", "jpg", "svg", "gif", "mp4"].includes(ext) ? ext : "jpeg";
    },
    // Unique, so two files called "image.jpg" never overwrite each other
    public_id: () => crypto.randomUUID(),
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) return callback(null, true);

    const error = new Error("Only image files can be uploaded");
    error.status = 400;
    callback(error);
  },
});
module.exports = { upload };
