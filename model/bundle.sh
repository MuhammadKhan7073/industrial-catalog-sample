# Set T to a node_modules folder that holds three 0.187 and esbuild, then run: T=... bash model/bundle.sh
NODE_PATH="$T" node "$T/esbuild/bin/esbuild" model/shackle.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=docs/model/shackle.min.js
