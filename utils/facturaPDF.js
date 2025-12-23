const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

function generarFacturaPDF(factura, pedido, detalles, usuario) {
    return new Promise((resolve, reject) => {
        const fileName = `factura_${factura.numero_factura}.pdf`;
        const filePath = path.join(__dirname, "../facturas", fileName);

        const doc = new PDFDocument({ margin: 40 });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // =============================
        // HEADER DE TU EMPRESA NEXLO
        // =============================
        doc
            .fontSize(22)
            .text("NEXLO S.A.", { align: "left" });

        doc
            .fontSize(10)
            .text("RUC: 1793107796001")
            .text("Dirección: Quito - Ecuador")
            .text("Teléfono: 0999999999")
            .text("Email: contacto@nexlo.com")
            .moveDown();

        doc
            .fontSize(14)
            .text(`FACTURA N°: ${factura.numero_factura}`)
            .text(`Fecha: ${factura.fecha}`)
            .moveDown();

        // =============================
        // DATOS DEL CLIENTE
        // =============================
        doc
            .fontSize(12)
            .text("Datos del Cliente:", { underline: true })
            .text(`Nombre: ${usuario.nombre}`)
            .text(`Correo: ${usuario.email}`)
            .moveDown();

        // =============================
        // TABLA DE PRODUCTOS
        // =============================
        doc.fontSize(12).text("Detalle del Pedido:", { underline: true });

        doc.moveDown();

        detalles.forEach((item) => {
            doc
                .fontSize(10)
                .text(
                    `${item.nombre}  | Cant: ${item.cantidad} | Precio: $${item.precio_unitario} | IVA: $${item.iva}`
                );
        });

        doc.moveDown();

        // =============================
        // RESUMEN
        // =============================
        doc
            .fontSize(12)
            .text(`Subtotal: $${factura.subtotal.toFixed(2)}`)
            .text(`IVA 15%: $${factura.iva.toFixed(2)}`)
            .text(`TOTAL: $${factura.total.toFixed(2)}`, { bold: true });

        doc.end();

        stream.on("finish", () => resolve(fileName));
        stream.on("error", reject);
    });
}

module.exports = generarFacturaPDF;
