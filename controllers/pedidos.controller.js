const pool = require("../config/db");

exports.crearPedido = async (req, res) => {
  const { usuario_id, items } = req.body;

  try {
    // 1️⃣ Validaciones básicas
    if (!usuario_id) {
      return res.status(400).json({ message: "Falta el usuario_id" });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "El pedido no tiene productos" });
    }

    let subtotal = 0;

    // 2️⃣ Calcular subtotal y validar stock
    for (const item of items) {
      const producto = await pool.query(
        "SELECT precio, stock FROM productos WHERE id = $1",
        [item.producto_id]
      );

      if (producto.rows.length === 0) {
        return res.status(400).json({
          message: `El producto con ID ${item.producto_id} no existe.`,
        });
      }

      const { precio, stock } = producto.rows[0];

      if (stock < item.cantidad) {
        return res.status(400).json({
          message: `Stock insuficiente para el producto ${item.producto_id}. Disponible: ${stock}`,
        });
      }

      subtotal += Number(precio) * item.cantidad;
    }

    // 3️⃣ Calcular IVA (15%) y total
    const iva = subtotal * 0.15;
    const total = subtotal + iva;

    // 4️⃣ Crear pedido principal
    const pedido = await pool.query(
      `INSERT INTO pedidos (usuario_id, total, fecha) 
       VALUES ($1, $2, NOW()) 
       RETURNING id`,
      [usuario_id, total]
    );

    const pedido_id = pedido.rows[0].id;

    // 5️⃣ Insertar detalles y descontar stock
    for (const item of items) {
      const producto = await pool.query(
        "SELECT precio, stock FROM productos WHERE id = $1",
        [item.producto_id]
      );

      const precio_unitario = Number(producto.rows[0].precio);
      const iva_item = precio_unitario * 0.15;

      // Insertar detalle
      await pool.query(
        `INSERT INTO pedidos_detalle 
          (pedido_id, producto_id, cantidad, precio_unitario, iva)
          VALUES ($1, $2, $3, $4, $5)`,
        [pedido_id, item.producto_id, item.cantidad, precio_unitario, iva_item]
      );

      // Descontar stock (verifica que no baje de 0)
      await pool.query(
        `UPDATE productos 
          SET stock = GREATEST(stock - $1, 0) 
          WHERE id = $2`,
        [item.cantidad, item.producto_id]
      );
    }

    // 6️⃣ Generar número de factura único
    const numero_factura = `FAC-${Date.now()}`;

    // 7️⃣ Crear factura
    const factura = await pool.query(
      `INSERT INTO facturas 
        (pedido_id, numero_factura, subtotal, iva, total, fecha)
        VALUES ($1, $2, $3, $4, $5, NOW())
        RETURNING *`,
      [pedido_id, numero_factura, subtotal, iva, total]
    );

    // 8️⃣ Devolver respuesta con todo el detalle
    res.json({
      message: "✅ Pedido y factura creados correctamente",
      pedido_id,
      factura: factura.rows[0],
      resumen: {
        subtotal,
        iva,
        total,
      },
    });
  } catch (error) {
    console.error("❌ Error al crear pedido:", error);
    res.status(500).json({ message: "Error interno al crear el pedido" });
  }
};

// 📦 Obtener todos los pedidos de un usuario
exports.obtenerPedidosUsuario = async (req, res) => {
  const usuario_id = req.params.id;

  try {
    const pedidos = await pool.query(
      `SELECT 
          p.id AS pedido_id,
          p.fecha,
          p.total,
          f.numero_factura,
          f.subtotal,
          f.iva
       FROM pedidos p
       LEFT JOIN facturas f ON f.pedido_id = p.id
       WHERE p.usuario_id = $1
       ORDER BY p.fecha DESC`,
      [usuario_id]
    );

    // Obtener detalles de cada pedido
    const pedidosConDetalles = [];

    for (const pedido of pedidos.rows) {
      const detalles = await pool.query(
        `SELECT 
            d.cantidad,
            d.precio_unitario,
            pr.nombre
         FROM pedidos_detalle d
         JOIN productos pr ON pr.id = d.producto_id
         WHERE d.pedido_id = $1`,
        [pedido.pedido_id]
      );

      pedidosConDetalles.push({
        ...pedido,
        detalles: detalles.rows
      });
    }

    res.json(pedidosConDetalles);
  } catch (error) {
    console.error("❌ Error al obtener pedidos:", error);
    res.status(500).json({ message: "Error al obtener los pedidos del usuario" });
  }
};
// ======================================================
// 🔹 Obtener TODOS los pedidos (para el admin)
// ======================================================
exports.obtenerTodosLosPedidos = async (req, res) => {
  try {
    const pedidos = await pool.query(`
      SELECT 
        p.id AS pedido_id,
        p.usuario_id,
        u.nombre AS nombre_usuario,
        p.total,
        p.fecha,
        f.numero_factura
      FROM pedidos p
      LEFT JOIN usuarios u ON p.usuario_id = u.id
      LEFT JOIN facturas f ON f.pedido_id = p.id
      ORDER BY p.fecha DESC
    `);

    res.json(pedidos.rows);
  } catch (error) {
    console.error("❌ Error al obtener todos los pedidos:", error);
    res.status(500).json({ message: "Error al obtener todos los pedidos" });
  }
};

// ======================================================
// 🔹 Contar TODOS los pedidos
// ======================================================
exports.contarPedidos = async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) AS total FROM pedidos");
    res.json({ total: Number(result.rows[0].total) });
  } catch (error) {
    console.error("❌ Error al contar pedidos:", error);
    res.status(500).json({ message: "Error al contar los pedidos" });
  }
};

// ======================================================
// 🔹 Eliminar un pedido
// ======================================================
exports.eliminarPedido = async (req, res) => {
  const { id } = req.params;

  try {
    // Eliminar factura relacionada (si existe)
    await pool.query("DELETE FROM facturas WHERE pedido_id = $1", [id]);

    // Eliminar los detalles del pedido
    await pool.query("DELETE FROM pedidos_detalle WHERE pedido_id = $1", [id]);

    // Finalmente eliminar el pedido
    await pool.query("DELETE FROM pedidos WHERE id = $1", [id]);

    res.json({ message: "Pedido eliminado correctamente ✅" });
  } catch (error) {
    console.error("❌ Error al eliminar pedido:", error);
    res.status(500).json({ message: "Error al eliminar el pedido" });
  }
};


