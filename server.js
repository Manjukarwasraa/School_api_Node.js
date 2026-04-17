const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const schoolRoutes = require("./routes/schoolRoutes");
app.use("/", schoolRoutes);

app.get("/", (req, res) => {
    res.send("School API Running...");
});

app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
});