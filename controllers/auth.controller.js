const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ======================================================
// 🔹 REGISTRO
// ======================================================
exports.register = async (req, res) => {
  try {
    const { nombre, email, password, rol } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ message: "Faltan datos" });
    }

    const userExists = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: "El email ya está registrado" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO usuarios (nombre, email, password, rol, fecha_registro) VALUES ($1, $2, $3, $4, NOW())",
      [nombre, email, hashedPassword, rol]
    );

    res.json({ message: "Usuario registrado exitosamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// ======================================================
// 🔹 LOGIN
// ======================================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await pool.query("SELECT * FROM usuarios WHERE email = $1", [email]);
    if (user.rows.length === 0) {
      return res.status(400).json({ message: "Credenciales incorrectas" });
    }

    const validPass = await bcrypt.compare(password, user.rows[0].password);
    if (!validPass) {
      return res.status(400).json({ message: "Credenciales incorrectas" });
    }

    const token = jwt.sign(
      { id: user.rows[0].id, email: user.rows[0].email, rol: user.rows[0].rol },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login exitoso",
      token,
      usuario: {
        id: user.rows[0].id,
        nombre: user.rows[0].nombre,
        email: user.rows[0].email,
        rol: user.rows[0].rol,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

// ======================================================
// 🔹 OBTENER TODOS LOS USUARIOS
// ======================================================
exports.obtenerUsuarios = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nombre, email, rol, fecha_registro FROM usuarios ORDER BY id ASC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener los usuarios" });
  }
};

// ======================================================
// 🔹 EDITAR USUARIO (por admin)
// ======================================================
exports.editarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, rol } = req.body;

    if (!nombre || !email || !rol) {
      return res.status(400).json({ message: "Faltan datos para actualizar" });
    }

    await pool.query(
      "UPDATE usuarios SET nombre = $1, email = $2, rol = $3 WHERE id = $4",
      [nombre, email, rol, id]
    );

    res.json({ message: "Usuario actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar el usuario" });
  }
};

// ======================================================
// 🔹 ELIMINAR USUARIO
// ======================================================
exports.eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM usuarios WHERE id = $1", [id]);

    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar el usuario" });
  }
};

// ======================================================
// 🔹 CONTAR USUARIOS
// ======================================================
exports.contarUsuarios = async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) AS total FROM usuarios");
    res.json({ total: Number(result.rows[0].total) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al contar los usuarios" });
  }
};
