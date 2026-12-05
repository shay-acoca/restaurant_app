// Registers scripts/loader.mjs (extension-less ESM imports) without the
// deprecated --experimental-loader flag.
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

register('./loader.mjs', pathToFileURL(`${import.meta.dirname}/`));
