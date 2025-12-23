const express = require("express");
const router = express.Router();
const {
  getProductos,
  getProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  contarProductos
} = require("../controllers/productos.controller");

router.get("/", getProductos);
router.get("/contar", contarProductos); 
router.get("/:id", getProducto);
router.post("/", crearProducto);
router.put("/:id", actualizarProducto);
router.delete("/:id", eliminarProducto);

module.exports = router;
