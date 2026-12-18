import {build} from 'esbuild';
import {copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
await build({stdin:{contents:"export {feature} from 'topojson-client';",resolveDir:new URL('../',import.meta.url).pathname},bundle:true,format:'esm',minify:true,outfile:new URL('public/vendor/topojson-feature.js',root).pathname,banner:{js:'/*! topojson-client 3.1.0 · Copyright 2012-2019 Michael Bostock · ISC, see topojson-client.LICENSE */'}});
await copyFile(new URL('node_modules/topojson-client/LICENSE',root),new URL('public/vendor/topojson-client.LICENSE',root));
