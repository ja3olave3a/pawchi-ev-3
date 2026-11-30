module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    files: [{ pattern: 'src/tests/**/*.test.js', watched: true }],
    preprocessors: { 'src/tests/**/*.test.js': ['esbuild'] },
    esbuild: {
      jsx: 'automatic',
      loader: { '.js': 'jsx' },
      define: {
        'import.meta.env.VITE_API_URL': '"http://localhost:8080/api/v1"',
        'process.env.NODE_ENV': '"test"',
      },
    },
    browsers: ['ChromeHeadless'],
    singleRun: true,
  });
};
