const express = require("express");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const reorderRoutes = require("./routes/reorderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Inventory Management API is running"
    });
});

app.use("/api/products", productRoutes);
app.use("/api/reorders", reorderRoutes);

module.exports = app;