import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get("/", (req, res) => {
  res.send("API E-commerce funcionando 🔥");
});

// Aquí luego cargarás tus rutas:
// import userRoutes from "./src/routes/usuarios.routes.js"
// app.use("/api/usuarios", userRoutes)

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
