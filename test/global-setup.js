// Build every fixture variant once, before the test files, and hand the
// results to them as inject('builds').
import { themeGlobalSetup } from '@nera-static/test-utils/theme'
import { ROOT, VARIANTS } from './variants.js'

export const { setup, teardown } = themeGlobalSetup({ root: ROOT, variants: VARIANTS })
