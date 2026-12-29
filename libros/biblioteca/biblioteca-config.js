/* Biblioteca de Investigación en Salud · configuración (Aula MIELSY)
   Las páginas están en esta misma carpeta: <id>-muestra.pak (muestra libre) y <id>-NN.pak (cifradas; la llave la entrega la central con la acción bibClave).
   VENTA: la biblioteca completa (8 libros) se compra en el Aula: producto BIB, plan BIB_COMPLETA. */
window.BIB = Object.assign(window.BIB || {}, {
  ASSETS: '', TEXTO: '',
  CENTRAL: 'https://script.google.com/macros/s/AKfycby2aHTFEx3BG7csPexzW5NVwz3Tx2Zuj8kMgnrF6YHk-_S8EYxJcY14oEw_WRi00UZE/exec',
  AULA_URL: 'https://aula.mielsy.org/',
  VENTA: { activa: true, url: 'https://aula.mielsy.org/comprar.html?producto=BIB&plan=BIB_COMPLETA', precioUSD: 39.99, precioGTQ: 312 }
});
