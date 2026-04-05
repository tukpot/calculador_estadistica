import Calculador from "./Calculador.js";

// ejemplo con datos del ejercicio 6, puse cantidad de intervalos 7 incluso si no es la recomendada XD
const calculadorEj6 = new Calculador({
  pathArchivo: "datosEj6.txt",
  decimales: 2,
  cantidadIntervalos: 7,
});

calculadorEj6.printTable()