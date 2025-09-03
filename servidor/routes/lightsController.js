let estado = "AUTO_OFF"; // estado lógico
let ultimoCheck = null;  
let estadoPrevio = estado; 

const { enviarNotificacion } = require('../telegram');
//const { enviarArduino, obtenerEstadoArduino } = require('./logicControllerLightArduino');

// ---- Lógica de actualización (AUTO) ----
async function actualizarEstado(ahora, amanecer, atardecer) {
  if (!(ahora instanceof Date)) ahora = new Date(ahora);

  const ahoraMs = ahora.getTime();
  const amanecerMs = amanecer.getTime();
  const atardecerMs = atardecer.getTime();

  if (!ultimoCheck) ultimoCheck = ahoraMs;

  let nuevoEstado = estado;

  if (estado.startsWith("AUTO")) {
    if (ultimoCheck < amanecerMs && ahoraMs >= amanecerMs) {
      nuevoEstado = "AUTO_OFF";
    } else if (ultimoCheck < atardecerMs && ahoraMs >= atardecerMs) {
      nuevoEstado = "AUTO_ON";
    }
  }

  if (nuevoEstado !== estadoPrevio) {
    let mensaje = "";

    switch (nuevoEstado) {
      case "AUTO_OFF":
        mensaje = "☀️ [AUTO] Luces apagadas";
        await enviarArduino("OFF");
        // Solo enviamos notificación si es automático
        enviarNotificacion(mensaje).catch(err => console.error("Error Telegram:", err.message));
        break;
      case "AUTO_ON":
        mensaje = "🌙 [AUTO] Luces encendidas";
        await enviarArduino("ON");
        // Solo enviamos notificación si es automático
        enviarNotificacion(mensaje).catch(err => console.error("Error Telegram:", err.message));
        break;
      case "MANUAL_ON":
        mensaje = "💡 Luces encendidas en modo MANUAL";
        await enviarArduino("ON");
        // No enviamos notificación
        break;
      case "MANUAL_OFF":
        mensaje = "💡 Luces apagadas en modo MANUAL";
        await enviarArduino("OFF");
        // No enviamos notificación
        break;
    }

    //console.log(mensaje);
    estadoPrevio = nuevoEstado;
  }

  estado = nuevoEstado;
  ultimoCheck = ahoraMs;
}

// ---- Funciones manuales ----
async function encenderManual() {
  await enviarArduino("ON");
  estado = "MANUAL_ON";
  console.log("💡 Luces encendidas en modo MANUAL");
}

async function apagarManual() {
  await enviarArduino("OFF");
  estado = "MANUAL_OFF";
  console.log("💡 Luces apagadas en modo MANUAL");
}

async function obtenerEstado() {
  const real = await obtenerEstadoArduino();
  return { estado, real };
}

module.exports = {
  actualizarEstado,
  encenderManual,
  apagarManual,
  obtenerEstado
};
