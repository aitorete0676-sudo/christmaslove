// Ella envía su respuesta al juego de un día. Si acierta, recibe la recompensa (el contenido del día).
import { leerCal, tokenOk, tokenDe, hoyMadrid, abierta, normaliza, diaPublico, json, error } from './_lib.js';

export async function POST(req) {
  const q = new URL(req.url).searchParams, id = q.get('id'), n = +q.get('dia');
  if (!(n >= 1 && n <= 24)) return error('Día no válido');
  const doc = await leerCal(id);
  if (!doc) return error('No existe', 404);
  const dueno = tokenOk(doc, tokenDe(req));
  if (!dueno && !abierta(n, doc.anio, hoyMadrid())) return error('Todavía no', 403);
  const d = doc.dias[n];
  if (!d || !d.juego || !d.juego.activo) return json({ ok: true, dia: diaPublico(d, true) });
  let body = {}; try { body = await req.json(); } catch {}
  if (normaliza(body.respuesta) !== d.juego.respuesta) return json({ ok: false });
  return json({ ok: true, dia: diaPublico(d, true) });
}
