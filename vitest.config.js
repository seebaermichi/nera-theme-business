import { neraConfig } from '@nera-static/test-utils/vitest'

export default neraConfig({
    // the fixture variants are built once, with the real CLI, before the test files
    globalSetup: ['test/global-setup.js'],
    // the image variants of the fixture take longer than the default 5 s,
    // and so does the clean build of clean-build.test.js
    testTimeout: 60000,
    hookTimeout: 180000,
})
