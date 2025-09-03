const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Para recibir JSON en POST
app.use(express.json());

// ===== Rutas de API =====
const { router: weatherRoutes, cache } = require("./routes/weather");
app.use("/api", weatherRoutes);

//Activar con otro com3 cuando se pueda
//const arduinoTemp = require("./routes/arduinoTemp");
//app.use("/arduinoT", arduinoTemp);

// ===== Control de luces =====
//const lights = require("./routes/lightsController");

// 🔦 Rutas de luces
//app.get("/luces", async (req, res) => {
  //const estado = await lights.obtenerEstado();
  //res.json(estado); // { estado: "...", real: "..." }
//});

//app.post("/luces/manual/on", async (req, res) => {
  //await lights.encenderManual();
  //const estado = await lights.obtenerEstado();
  //res.json(estado);
//});

//app.post("/luces/manual/off", async (req, res) => {
  //await lights.apagarManual();
  //const estado = await lights.obtenerEstado();
  //res.json(estado);
//});

// ===== Servir HTML =====
app.use(express.static(path.join(__dirname, "public")));

// ===== Lógica de control automático =====
setInterval(() => {
  if (cache.datos) {
    const ahora = new Date();

    // sunrise y sunset de la caché son strings tipo "07:34:00"
    const sunrise = new Date(`${ahora.toDateString()} ${cache.datos.sunrise}`);
    const sunset  = new Date(`${ahora.toDateString()} ${cache.datos.sunset}`);

    // Actualiza el estado de las luces según la lógica de cruce exacto
    //lights.actualizarEstado(ahora, sunrise, sunset);

  }
}, 2000); // cada minuto

// ===== ChatBot =====
const { enviarNotificacion } = require('./telegram');
require('./telegramListener');


// ===== Ruta para Alexa =====
app.post("/alexa", (req, res) => {
  const requestBody = req.body;

  console.log("📩 Petición de Alexa:", JSON.stringify(requestBody, null, 2));

  let respuestaTexto = "Hola, tu servidor local ya está conectado a Alexa";

  // Si es LaunchRequest (cuando abres la Skill)
  if (requestBody.request.type === "LaunchRequest") {
    respuestaTexto = "Hola, ¿qué deseas hacer en casa?";
  }

  // Si es el Intent de consultar temperatura
  if (
    requestBody.request.type === "IntentRequest" &&
    requestBody.request.intent.name === "ConsultarTemperaturaIntent"
  ) {
    // Obtenemos la temperatura de tu cache
    const temp = cache.datos?.temperatura ?? "desconocida";
    respuestaTexto = `La temperatura actual es ${temp} grados`;
  }

  const alexaResponse = {
    version: "1.0",
    response: {
      outputSpeech: {
        type: "PlainText",
        text: respuestaTexto,
      },
      shouldEndSession: true,
    },
  };

  res.json(alexaResponse);
});


// ===== Iniciar servidor =====
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
