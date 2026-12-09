#!/usr/bin/env node
/*
 * Prepara la copia que se publica en GitHub Pages.
 *
 * El sitio de producción vive en la raíz de gambita.net, así que sus rutas
 * son absolutas ("/assets/...", "/servicios/"). GitHub Pages sirve este
 * repositorio en un subdirectorio (/gambita-web/), donde esas rutas darían
 * 404. Este script copia el sitio a _site/ y les añade el prefijo, sin tocar
 * los ficheros originales.
 *
 * Uso: node tools/pages-prefix.mjs [prefijo]
 *      node tools/pages-prefix.mjs /gambita-web
 */

import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const DESTINO = join(RAIZ, '_site');
const PREFIJO = (process.argv[2] || '/gambita-web').replace(/\/+$/, '');

/* Lo que no forma parte del sitio publicado. */
const EXCLUIR = new Set(['.git', '.github', '_site', 'deploy', 'tools', 'README.md']);

const TIPOS = new Set(['.html', '.css', '.js', '.svg', '.webmanifest']);

/* Rutas absolutas que apuntan a recursos propios del sitio. */
const RUTAS = /(["'(])\/(assets|servicios|privacidad|vigia|post|grub|404\.html)/g;

async function recorrer(dir) {
  const salida = [];
  for (const entrada of await readdir(dir)) {
    if (EXCLUIR.has(entrada)) continue;
    const ruta = join(dir, entrada);
    const info = await stat(ruta);
    if (info.isDirectory()) salida.push(...(await recorrer(ruta)));
    else salida.push(ruta);
  }
  return salida;
}

await rm(DESTINO, { recursive: true, force: true });
await mkdir(DESTINO, { recursive: true });

for (const entrada of await readdir(RAIZ)) {
  if (EXCLUIR.has(entrada)) continue;
  await cp(join(RAIZ, entrada), join(DESTINO, entrada), { recursive: true });
}

let tocados = 0;
for (const fichero of await recorrer(DESTINO)) {
  if (!TIPOS.has(extname(fichero))) continue;
  const original = await readFile(fichero, 'utf8');
  const nuevo = original.replace(RUTAS, (_, quote, ruta) => `${quote}${PREFIJO}/${ruta}`);
  if (nuevo !== original) {
    await writeFile(fichero, nuevo);
    tocados += 1;
  }
}

/* GitHub Pages sirve 404.html para las rutas que no existen. */
console.log(`_site listo con el prefijo ${PREFIJO}: ${tocados} ficheros reescritos`);
