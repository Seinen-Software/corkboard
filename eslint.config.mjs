import { FlatCompat } from '@eslint/eslintrc'

const compat = new FlatCompat({ baseDirectory: import.meta.dirname })

export default [
  {
    ignores: [
      'eslint.config.mjs',
      '.next/**',
      'out/**',
    ]
  },
  ...compat.config({
    extends: ['next/core-web-vitals', 'next/typescript'],
  }),
]
