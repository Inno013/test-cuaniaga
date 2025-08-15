var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

var indexRouter = require("./routes/index");

const { jwtMiddleware } = require("./middleware/auth");
var { setDataUser } = require("./middleware/userDetector");
var errorHandler = require("./middleware/errorHandler");

var app = express();

app.use(setDataUser);
app.use(logger("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use(jwtMiddleware);
app.use("/api", indexRouter);
app.use(errorHandler);

module.exports = app;
