/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Tipos permitidos según docs/CODING_STANDARDS.md sección 11.2
    'type-enum': [
      2,
      'always',
      [
        'feat',     // Nueva funcionalidad
        'fix',      // Bug fix
        'chore',    // Tooling, deps, config
        'docs',     // Solo documentación
        'style',    // Formato sin cambio de lógica
        'refactor', // Refactor sin cambio de comportamiento
        'perf',     // Performance
        'test',     // Tests
        'build',    // Build system
        'ci',       // CI/CD
        'revert',   // Revert
      ],
    ],
    // Subject siempre minúscula al inicio (excepto siglas, lo controlamos en review)
    'subject-case': [2, 'never', ['pascal-case', 'upper-case']],
    // Subject sin punto final
    'subject-full-stop': [2, 'never', '.'],
    // Subject máximo 100 caracteres (más permisivo que el default de 72
    // porque a veces los nombres de scope son largos)
    'header-max-length': [2, 'always', 100],
    // Body con líneas razonables
    'body-max-line-length': [1, 'always', 100], // warning, no error
  },
};
