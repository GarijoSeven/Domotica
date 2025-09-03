const express = require("express");
const axios = require("axios");

const router = express.Router();

// 🔑 tu API key de OpenWeatherMap
const API_KEY = "820f1b021c3829bb889140c5aa8c9b18"; 
const CIUDAD = "Elda,ES"; 

// Guardamos la última respuesta
let cache = {
  datos: null,
  ultimaActualizacion: null,
};

// Función para actualizar clima
async function actualizarClima() {
  try {
    console.log("🌍 Consultando clima en OpenWeather...");
    const respuesta = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${CIUDAD}&units=metric&appid=${API_KEY}&lang=es`
    );

    // 🔹 Calculamos sunrise y sunset en hora local
    const sys = respuesta.data.sys;
    const sunriseLocal = new Date(sys.sunrise * 1000).toLocaleTimeString("es-ES");
    const sunsetLocal  = new Date(sys.sunset * 1000).toLocaleTimeString("es-ES");

    cache.datos = {
      ciudad: respuesta.data.name,
      temperatura: Math.round(respuesta.data.main.temp), // 🔹 Redondeada
      humedad: respuesta.data.main.humidity,            // 🔹 Humedad
      clima: respuesta.data.weather[0].description,
      icono: `https://openweathermap.org/img/wn/${respuesta.data.weather[0].icon}@2x.png`,
      sunrise: sunriseLocal,                            // 🔹 Amanecer
      sunset: sunsetLocal,                              // 🔹 Atardecer
      actualizado: new Date().toLocaleString("es-ES")
    };
    cache.ultimaActualizacion = Date.now();

    // 🔹 Mensaje en consola al actualizar
    console.log(`✅ Clima actualizado: ${cache.datos.ciudad} - Temp: ${cache.datos.temperatura}°C - Humedad: ${cache.datos.humedad}%`);
    //console.log(`🌅 Amanecer: ${cache.datos.sunrise} | 🌇 Atardecer: ${cache.datos.sunset}`);
  } catch (error) {
    console.error("❌ Error al consultar clima:", error.message);
  }
}

// Primera actualización al arrancar
actualizarClima();

// Actualizar cada 1 horas (1 * 60 * 60 * 1000 ms)
setInterval(actualizarClima, 1 * 60 * 60 * 1000);

// Ruta API -> siempre devuelve la última caché
router.get("/temperatura", (req, res) => {
  if (cache.datos) {
    //console.log(`📡 API consultada desde caché: Temp ${cache.datos.temperatura}°C, Humedad ${cache.datos.humedad}%`); //Activar linea si envia datos mal o falla cache
    //console.log(`📡 Datos desde caché (actualizados hace ${(Date.now() - cache.ultimaActualizacion)/1000}s)`); //Activar linea si envia datos mal o falla cache
    res.json(cache.datos);
  } else {
    res.status(503).json({ error: "Clima aún no disponible. Intenta de nuevo en unos segundos." });
  }
});

module.exports = { router, cache };

