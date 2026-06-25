const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

require("dotenv").config();

const apiRouter = require("./routes/api");

const app = express();
const port = Number(process.env.PORT || 4174);

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());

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

app.listen(port, () => {
  console.log(`Bits3 website running at http://localhost:${port}`);
});
