const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

require("dotenv").config();

const apiRouter = require("./routes/api");
const { ensureUploadDir } = require("./lib/storage");

const app = express();
const port = Number(process.env.PORT || 4175);
const uploadDir = ensureUploadDir();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

app.use("/uploads", express.static(uploadDir));
app.use("/api", apiRouter);

app.use("/admin", express.static(path.join(__dirname, "admin")));
app.use(express.static(__dirname));

app.get("/admin", (_req, res) => {
  res.sendFile(path.join(__dirname, "admin", "index.html"));
});

app.get("/admin/login", (_req, res) => {
  res.sendFile(path.join(__dirname, "admin", "login.html"));
});

app.get("/admin/setup", (_req, res) => {
  res.sendFile(path.join(__dirname, "admin", "setup.html"));
});

app.get("/p/:slug", (_req, res) => {
  res.sendFile(path.join(__dirname, "page.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`i-Axes website running on port ${port}`);
});
