const axios = require('axios');

const TOKEN = '8362531673:AAGGyXMh2JGoR9OvW0Dnim8wXlR0ZXhWQoU';
const CHAT_ID = '1249375906';

async function enviarNotificacion(mensaje) {
    try {
        await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
            chat_id: CHAT_ID,
            text: mensaje
        });
        //console.log('Notificación enviada:', mensaje); Descomentar para depurar errores
    } catch (err) {
        console.error('Error al enviar notificación:', err.message);
    }
}

// Exportamos la función para poder usarla en otros archivos
module.exports = { enviarNotificacion };
