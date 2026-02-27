const express = require("express");
const cors = require("cors");
const app = express();
const bodyParser = require("body-parser");
const dboperation = require("./queries/dboperation");
const port = 3000;

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(bodyParser.json());

app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.get("/users", dboperation.getUsers);
app.post("/users", dboperation.saveUser);
app.delete("/users/:id", dboperation.deleteUser);
app.put("/users/:id", dboperation.updateUser);

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
