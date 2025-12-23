const express = require("express");
const router = express.Router();
const {
  register,
  login,
  obtenerUsuarios,
  editarUsuario,
  eliminarUsuario,
  contarUsuarios
} = require("../controllers/auth.controller");

// 🔹 Autenticación
router.post("/register", register);
router.post("/login", login);

// 🔹 Administración de usuarios
router.get("/usuarios", obtenerUsuarios);
router.put("/usuarios/:id", editarUsuario);
router.delete("/usuarios/:id", eliminarUsuario);
router.get("/usuarios/contar", contarUsuarios);

module.exports = router;
