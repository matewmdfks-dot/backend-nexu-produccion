const express = require("express");
const router = express.Router();

const {
  crearPedido,
  obtenerPedidosUsuario,
  obtenerTodosLosPedidos,
  contarPedidos,
  eliminarPedido
} = require("../controllers/pedidos.controller");

// 🧾 Crear un nuevo pedido
router.post("/", crearPedido);

// 📦 Obtener pedidos por usuario
router.get("/usuario/:id", obtenerPedidosUsuario);

// 📋 Obtener TODOS los pedidos (Admin)
router.get("/", obtenerTodosLosPedidos);

// 🔢 Contar pedidos
router.get("/contar", contarPedidos);

// ❌ Eliminar pedido
router.delete("/:id", eliminarPedido);

module.exports = router;
