const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");
const newsRoutes = require("./routes/news");
const videosRoutes = require("./routes/videos");
const projectsRoutes = require("./routes/projects");
const teamRoutes = require("./routes/team");
const zonesRoutes = require("./routes/zones");
const bilanRoutes = require("./routes/bilan");
const chiffresRoutes = require("./routes/chiffres");
const { regenerateAfterChanges } = require("./regenerate");

const app = express();

app.use(cors());
app.use((req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(regenerateAfterChanges);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/videos", videosRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/zones", zonesRoutes);
app.use("/api/bilan", bilanRoutes);
app.use("/api/chiffres", chiffresRoutes);

module.exports = app;
