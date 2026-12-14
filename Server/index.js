require("dotenv").config();

const express = require("express");
const app = express();
const musicRouter = require("./router/router");

const port = process.env.PORT || 8000;

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use("/", musicRouter);

app.listen(port, () => {
  console.log("Server is running on port " + port);
});
