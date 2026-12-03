// Types for `import logo from "…/logo.png"` and Next.js' own globals.
//
// Next.js normally provides these through next-env.d.ts, but that file is generated when Next
// first runs and is git-ignored. A fresh checkout (the Jenkins pipeline type-checks right after
// `npm ci`) doesn't have it yet, so these references are kept here, in a committed file.
/// <reference types="next" />
/// <reference types="next/image-types/global" />
