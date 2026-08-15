const express = require("express");

const {
    getReorders
} = require("../controllers/reorderController");

const router = express.Router();

router.get("/", getReorders);

module.exports = router;