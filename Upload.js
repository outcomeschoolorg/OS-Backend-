

require("dotenv").config();
const express = require("express");
const cors = require("cors");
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
    public_id: (req, file) => file.originalname.split(".")[0], 
  },
});

const upload = multer({ storage });
module.exports = { upload };
