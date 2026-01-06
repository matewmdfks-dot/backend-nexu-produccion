const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/productos", require("./routes/productos.routes"));
app.use("/api/pedidos", require("./routes/pedidos.routes"));
app.use("/facturas", express.static("facturas"));
app.use("/facturas", require("./routes/facturas"));

app.listen(4000, () => {
  console.log("🔥 Servidor corriendo en http://localhost:4000");
});
