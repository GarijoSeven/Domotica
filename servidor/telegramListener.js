const axios = require('axios');
const { encenderManual, apagarManual, obtenerEstado } = require('./routes/lightsController');
//const { obtenerDatosArduino } = require('./routes/arduinoTemp'); // Importamos los datos de Arduino

const TOKEN = '8362531673:AAGGyXMh2JGoR9OvW0Dnim8wXlR0ZXhWQoU';
let offset = 0;

async function revisarMensajes() {
    try {
        const res = await axios.get(`https://api.telegram.org/bot${TOKEN}/getUpdates?offset=${offset}`);
        const updates = res.data.result;

        for (const update of updates) {
            offset = update.update_id + 1;

            if (update.message && update.message.text) {
                const texto = update.message.text.toLowerCase();
                console.log('📩 Mensaje recibido:', texto);

                let respuesta = '';

                if (texto.includes('encender luz')) {
                    await encenderManual();
                    respuesta = "💡 He encendido la luz en modo MANUAL";
                } else if (texto.includes('apagar luz')) {
                    await apagarManual();
                    respuesta = "💡 He apagado la luz en modo MANUAL";
                } else if (texto.includes('estado luz')) {
                    const estadoActual = await obtenerEstado(); 
                    respuesta = `📊 El estado actual de la luz es: ${estadoActual.estado}`;
                } else if (texto.includes('temperatura')) {
                    const datos = obtenerDatosArduino();
                    if (datos.temperatura !== null && datos.humedad !== null) {
                        respuesta = `🌡️ Temperatura: ${datos.temperatura}°C\n💧 Humedad: ${datos.humedad}%`;
                    } else {
                        respuesta = "⚠️ Aún no hay datos del Arduino.";
                    }
                } else if (texto.includes('comandos')) {
                    respuesta = "❓ Comandos disponibles:\n- encender luz\n- apagar luz\n- estado luz\n- temperatura\n- comandos";
                } else {
                    respuesta = "❓ Comando no reconocido. Escribe 'comandos' para ver la lista de comandos disponibles.";
                }

                // Responder al usuario
                await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                    chat_id: update.message.chat.id,
                    text: respuesta
                });
            }
        }
    } catch (err) {
        // Ignorar error 409 Conflict (webhook activo), loguear otros errores
        if (!err.response || err.response.status !== 409) {
            console.error('Error al revisar mensajes:', err.message);
        }
    }
}

// Revisar cada 2 segundos
setInterval(revisarMensajes, 2000);
