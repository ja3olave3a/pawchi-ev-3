// Configuración de Karma: corre las pruebas Jasmine en Chrome sin ventana
// y genera el reporte de cobertura en la carpeta coverage/.
const fs = require('fs');
const { createInstrumenter } = require('istanbul-lib-instrument');

// Plugin de esbuild que instrumenta solo el código de la app (no las pruebas)
// para que karma-coverage pueda medir qué líneas se ejecutaron.
const instrumentador = createInstrumenter({ esModules: true, parserPlugins: ['jsx'] });
const cobertura = {
  name: 'cobertura',
  setup(build) {
    build.onLoad({ filter: /src[\\/](components|context|hooks|pages|routes|services|utils)[\\/].*\.(js|jsx)$/ }, (archivo) => {
      const codigo = fs.readFileSync(archivo.path, 'utf8');
      return { contents: instrumentador.instrumentSync(codigo, archivo.path), loader: 'jsx' };
    });
  },
};

module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    files: [{ pattern: 'src/tests/**/*.test.js', watched: true }],
    preprocessors: { 'src/tests/**/*.test.js': ['esbuild'] },
    esbuild: {
      jsx: 'automatic',
      loader: { '.js': 'jsx' },
      plugins: [cobertura],
      define: {
        'import.meta.env.VITE_API_URL': '"http://localhost:8080/api/v1"',
        'import.meta.env.BASE_URL': '"/"',
        'process.env.NODE_ENV': '"test"',
      },
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage/',
      reporters: [{ type: 'html', subdir: 'html' }, { type: 'text-summary' }, { type: 'text', file: 'resumen.txt' }],
    },
    browsers: ['ChromeSinVentana'],
    customLaunchers: {
      ChromeSinVentana: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
    singleRun: true,
  });
};
