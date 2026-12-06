const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("E-commerce API is running!");
});

const userRoutes = require("./routes/userRoutes");

app.use("/users", userRoutes);

module.exports = app;