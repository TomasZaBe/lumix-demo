/**
 * Plugin de Expo: compila el código C++ de React Native con CMake 3.31.6.
 *
 * La versión por defecto del Android SDK (3.22.1) trae un ninja antiguo que en Windows falla con rutas
 * de más de 260 caracteres ("ninja: error: mkdir(...): No such file or directory").
 * CMake 3.31.6 incluye ninja 1.12, que sí soporta rutas largas (con LongPathsEnabled activo en Windows).
 * Se instala con: sdkmanager "cmake;3.31.6"
 */

const { withAppBuildGradle } = require('expo/config-plugins');

const CMAKE_VERSION = '3.31.6';

module.exports = function withCmakeVersion(config) {
  return withAppBuildGradle(config, (cfg) => {
    const marcador = `version "${CMAKE_VERSION}"`;
    if (!cfg.modResults.contents.includes(marcador)) {
      cfg.modResults.contents = cfg.modResults.contents.replace(
        /\nandroid \{\n/,
        `\nandroid {\n    externalNativeBuild {\n        cmake {\n            ${marcador}\n        }\n    }\n`
      );
    }
    return cfg;
  });
};
