#!/bin/bash
# bash kaynak/derle.sh — three.js 0.180 ve esbuild'in olduğu node_modules yolunu NM ile ver
cd "$(dirname "$0")/.."; NM="${NM:-node_modules}"; NODE_PATH="$NM" node -e "require(process.argv[1]+'/esbuild').buildSync({entryPoints:['kaynak/site.js'],bundle:true,minify:true,format:'esm',target:'es2021',outfile:'js/site.js',nodePaths:[process.argv[1]],legalComments:'none'})" "$NM" && ls -la js/site.js
