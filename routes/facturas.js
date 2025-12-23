const express = require("express");
const router = express.Router();
const { generarFacturaPDF } = require("../controllers/facturaController");

router.get("/:id/pdf", generarFacturaPDF);

module.exports = router;
