const pool = require("../config/db");

// 📦 OBTENER TODOS LOS PRODUCTOS
exports.getProductos = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM productos ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener productos" });
  }
};

// 🔍 OBTENER UN PRODUCTO POR ID
exports.getProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM productos WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener producto" });
  }
};

// ➕ CREAR PRODUCTO
exports.crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, imagen, categoria, es_oferta, precio_oferta } = req.body;

    await pool.query(
      `INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria, es_oferta, precio_oferta)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [nombre, descripcion, precio, stock, imagen, categoria, es_oferta, precio_oferta]
    );

    res.json({ message: "Producto creado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al crear producto" });
  }
};

// ✏️ ACTUALIZAR PRODUCTO
exports.actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock, imagen, categoria, es_oferta, precio_oferta } = req.body;

    await pool.query(
      `UPDATE productos 
       SET nombre=$1, descripcion=$2, precio=$3, stock=$4, imagen=$5, categoria=$6, es_oferta=$7, precio_oferta=$8
       WHERE id=$9`,
      [nombre, descripcion, precio, stock, imagen, categoria, es_oferta, precio_oferta, id]
    );

    res.json({ message: "Producto actualizado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar producto" });
  }
};

// 🗑️ ELIMINAR PRODUCTO
exports.eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM productos WHERE id = $1", [id]);
    res.json({ message: "Producto eliminado correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al eliminar producto" });
  }
};

// 🔢 CONTAR TODOS LOS PRODUCTOS
exports.contarProductos = async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) AS total FROM productos");
    res.json({ total: Number(result.rows[0].total) });
  } catch (error) {
    console.error("❌ Error al contar productos:", error);
    res.status(500).json({ message: "Error al contar los productos" });
  }
};
