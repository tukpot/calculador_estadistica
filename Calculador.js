import fs from 'fs';
import roundUp from './roundUp.js';

export default class Calculador {
    constructor({ pathArchivo, decimales, cantidadIntervalos }) {
        this.datos = this.leerNumerosDesdeArchivo(pathArchivo)
        this.cantidadIntervalos = cantidadIntervalos;
        this.decimales = decimales;

        this.generarIntervalos();
    }

    getRango() {
        const primerDato = this.datos[0];
        const ultimoDato = this.datos[this.datos.length - 1];
        return ultimoDato - primerDato;
    }

    getAmplitud() {
        const amplitud = roundUp(this.getRango() / this.cantidadIntervalos, this.decimales);
        return amplitud;
    }

    getModa() {
        const indexClaseModal = this.intervalos.map(o => o.frecuencia).indexOf(Math.max(...this.intervalos.map(o => o.frecuencia)));
        const claseModal = this.intervalos[indexClaseModal];

        const limiteInferiorClaseModal = claseModal["x-"];
        const claseAnteriorALaModa = this.intervalos[indexClaseModal - 1];
        const clasePosteriorALaModa = this.intervalos[indexClaseModal + 1];

        const fm = claseModal.frecuencia;
        const f1 = claseAnteriorALaModa.frecuencia;
        const f2 = clasePosteriorALaModa.frecuencia;

        const divisor = (fm - f1) + (fm - f2);

        const modaResult = limiteInferiorClaseModal + ((fm - f1) * this.getAmplitud()) / divisor;
        return modaResult;
    }

    getPercentil(k) {
        const N = this.datos.length;// N es el total de datos
        const posicion = (k / 100) * N;

        let indexClasePercentil;
        for (let i = 0; i < this.intervalos.length; i++) {
            if (this.intervalos[i].frecuenciaAcumulada >= posicion) {
                indexClasePercentil = i;
                break;
            }
        }
        const clasePercentil = this.intervalos[indexClasePercentil];
        const claseAnteriorAlPercentil = this.intervalos[indexClasePercentil - 1];

        const L = this.intervalos[indexClasePercentil]["x-"];
        const F = claseAnteriorAlPercentil.frecuenciaAcumulada;

        const result = L + ((posicion - F) / clasePercentil.frecuencia) * this.getAmplitud();
        return result;
    }

    leerNumerosDesdeArchivo(ruta) {
        try {
            // leer el archivo texto (utf-8) (debe ser un archivo .txt con números uno abajo del otro)
            const contenido = fs.readFileSync(ruta, 'utf-8');
            const arrayDeNumeros = contenido
                .split(/\s+/) // divide por cualquier espacio en blanco (espacio tabs breakline etc) (o casi todos ni idea tampoco cosas falopa)
                .filter(SR => SR.trim() !== '') // omitir cosas vacias (no omite 0, es para casos con 2 breakline seguidos o cosas así)
                .map(numStr => {
                    const normalizado = numStr.replace(',', '.'); // si son números con coma los cambia por números con punto que es lo que soporta javaescrí
                    return parseFloat(normalizado);
                });

            return arrayDeNumeros.sort((a, b) => a - b);
        } catch (error) {
            console.error("Error al leer el archivo:", error.message);
            return [];
        }
    }

    generarIntervalos() {
        const intervalos = [];
        const paso = 1 / Math.pow(10, this.decimales); // si decimales = 2, paso = 0.01
        const amplitudEfectiva = this.getAmplitud() - paso; // ajustamos la amplitud efectiva restándole el salto

        let xMenos = Number(this.datos[0].toFixed(this.decimales));

        for (let i = 0; i < this.cantidadIntervalos; i++) {
            // x+ es el inicio del intervalo + la amplitud ajustada
            let xMas = Number((xMenos + amplitudEfectiva).toFixed(this.decimales));

            const intervalo = {
                'z-': Number((xMenos - paso / 2).toFixed(this.decimales + 1)),
                'z+': Number((xMas + paso / 2).toFixed(this.decimales + 1)),
                'x-': xMenos,
                'x*': Number(((xMenos + xMas) / 2).toFixed(this.decimales + 1)),
                'x+': xMas,
                frecuencia: 0,
                frecuenciaAcumulada: 0
            };

            intervalos.push(intervalo);

            // El siguiente xMenos es el xMas actual + 0.01
            xMenos = Number((xMas + paso).toFixed(this.decimales));
        }

        let intervaloActual = 0;
        // obtengo frecuencias
        for (const dato of this.datos) {
            if (dato <= intervalos[intervaloActual]['x+']) {
                intervalos[intervaloActual].frecuencia++
            } else {
                intervaloActual++;
                intervalos[intervaloActual].frecuencia++
            }
        }

        //obtengo frecuencias acumuladas
        let suma = 0;
        for (let i = 0; i < intervalos.length; i++) {
            suma += intervalos[i].frecuencia;
            intervalos[i].frecuenciaAcumulada = suma;
        }

        this.intervalos = intervalos;

    }
    printTable() {
        console.log("z-\tx-\tx*\tx+\tz+\tni\t<");
        this.intervalos.forEach(intervalo => {
            const row = [
                intervalo['z-'].toString().replace('.', ','),
                intervalo['x-'].toString().replace('.', ','),
                intervalo['x*'].toString().replace('.', ','),
                intervalo['x+'].toString().replace('.', ','),
                intervalo['z+'].toString().replace('.', ','),
                intervalo.frecuencia,
                intervalo.frecuenciaAcumulada
            ].join('\t');
            console.log(row);
        });
    }

}