const express = require("express");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

const router = express.Router();

const serial = new SerialPort({ path: "COM3", baudRate: 9600 });
const parser = serial.pipe(new ReadlineParser({ delimiter: "\n" }));

// Últimos datos recibidos de Arduino
let ultimoDato = { temperatura: null, humedad: null };

// 📡 Escuchar datos de Arduino: "25.3,60.4"
parser.on("data", (data) => {
  try {
    const [temp, hum] = data.trim().split(",");
    ultimoDato = {
      temperatura: parseFloat(temp),
      humedad: parseFloat(hum),
    };
    // console.log("Datos Arduino actualizados:", ultimoDato); // Activar si quieres depurar
  } catch (err) {
    console.error("Error parseando datos Arduino:", err);
  }
});

// 🚀 Ruta API Express
router.get("/", (req, res) => {
  if (ultimoDato.temperatura !== null && ultimoDato.humedad !== null) {
    res.json(ultimoDato);
  } else {
    res.status(503).json({ error: "Sin datos del Arduino todavía" });
  }
});

// 📡 Función para obtener datos desde otros módulos (Telegram)
function obtenerDatosArduino() {
  return ultimoDato;
}

module.exports = {
  router,              // Ruta Express
  obtenerDatosArduino, // Función para usar en Telegram u otros módulos
};
