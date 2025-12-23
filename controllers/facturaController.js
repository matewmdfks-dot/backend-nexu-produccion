const PDFDocument = require("pdfkit");
const pool = require("../config/db");
const path = require("path");

exports.generarFacturaPDF = async (req, res) => {
    const { id } = req.params;

    try {
        // Obtener factura
        const factura = await pool.query(
            "SELECT * FROM facturas WHERE id = $1",
            [id]
        );

        if (factura.rows.length === 0) {
            return res.status(404).json({ message: "Factura no encontrada" });
        }

        const f = factura.rows[0];

        // Obtener pedido
        const pedido = await pool.query(
            "SELECT * FROM pedidos WHERE id = $1",
            [f.pedido_id]
        );

        const p = pedido.rows[0];

        // Obtener detalles
        const detalles = await pool.query(
            `SELECT d.*, pr.nombre 
             FROM pedidos_detalle d 
             INNER JOIN productos pr ON pr.id = d.producto_id
             WHERE pedido_id = $1`,
            [f.pedido_id]
        );

        // Generar PDF
        const doc = new PDFDocument({ margin: 50 });

        res.setHeader("Content-disposition", `inline; filename=factura_${f.id}.pdf`);
        res.setHeader("Content-type", "application/pdf");

        doc.pipe(res);

        // ENCABEZADO NEXLO
        doc
            .fontSize(20)
            .text("NEXLO S.A.", { align: "center" })
            .moveDown(0.5);

        doc.fontSize(10).text("RUC: 1799999999001", { align: "center" });
        doc.text("Dirección: Quito - Ecuador", { align: "center" });
        doc.text("Teléfono: 0999999999", { align: "center" });
        doc.moveDown();

        // Datos Factura
        doc.fontSize(12).text(`Factura N°: ${f.numero_factura}`);
        doc.text(`Fecha: ${new Date(f.fecha).toLocaleString()}`);
        doc.moveDown();

        // Tabla de detalles
        doc.fontSize(12).text("Detalle de productos", { underline: true });
        doc.moveDown(0.5);

        detalles.rows.forEach((d) => {
            doc.text(
                `${d.nombre}  | Cant: ${d.cantidad}  | P.Unit: $${d.precio_unitario}  | IVA: $${d.iva}`
            );
        });

        doc.moveDown();

        // Totales
        doc.fontSize(12).text(`Subtotal: $${f.subtotal}`);
        doc.text(`IVA 15%: $${f.iva}`);
        doc.text(`Total: $${f.total}`);

        doc.end();

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al generar el PDF" });
    }
};
