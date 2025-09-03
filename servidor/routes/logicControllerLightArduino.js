// arduino.js
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

//const port = new SerialPort({
  //path: 'COM3', // ⚠️ ajusta a tu puerto real
  //baudRate: 9600
//});

const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

let ultimoEstado = " "; // valor por defecto hasta recibir confirmación

parser.on("data", (data) => {
  const msg = data.trim();
  if (msg === "ON" || msg === "OFF") {
    ultimoEstado = msg;
    console.log("📥 Arduino respondió:", msg);
  }
});

// Enviar comando y esperar respuesta
function enviarArduino(comando) {
  return new Promise((resolve, reject) => {
    port.write(comando + '\n', (err) => {
      if (err) return reject(err);

      // Esperamos la próxima respuesta del Arduino
      parser.once("data", (data) => {
        resolve(data.trim()); // "ON" o "OFF"
      });
    });
  });
}

// Obtener estado actual confirmado
async function obtenerEstadoArduino() {
  return enviarArduino("STATUS");
}

function getUltimoEstado() {
  return ultimoEstado;
}

module.exports = { enviarArduino, obtenerEstadoArduino, getUltimoEstado };
