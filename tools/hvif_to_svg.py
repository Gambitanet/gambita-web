#!/usr/bin/env python3
"""Convierte iconos nativos de Haiku (BMessage 'IMSG') a SVG.

Basado en el codigo MIT de Haiku:
  src/libs/icon/message/MessageImporter.cpp
  src/libs/icon/shape/VectorPath.cpp
  src/libs/icon/shape/Shape.cpp
  src/libs/icon/style/Style.cpp
  src/libs/icon/style/GradientTransformable.cpp
  src/libs/icon/transformer/*.cpp
  src/kits/app/MessageAdapter.cpp

Uso: hvif_to_svg.py icono.imsg salida.svg

Los iconos de Haiku son MIT. Este conversor es codigo propio basado en
la documentacion y el codigo MIT de Haiku citado arriba.
"""
import struct
import sys
import os
import math

PAD8 = lambda n: (n + 7) & ~7


def fourcc(u):
    return struct.pack('<I', u)[::-1].decode('latin1')


class Reader:
    def __init__(self, data, pos=0, swap=False):
        self.d = data
        self.p = pos
        self.swap = swap

    def u8(self):
        v = self.d[self.p]
        self.p += 1
        return v

    def read(self, n):
        v = self.d[self.p:self.p + n]
        self.p += n
        return v

    def u16(self):
        fmt = '>H' if self.swap else '<H'
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += 2
        return v

    def u32(self):
        fmt = '>I' if self.swap else '<I'
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += 4
        return v

    def i32(self):
        fmt = '>i' if self.swap else '<i'
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += 4
        return v

    def f32(self):
        fmt = '>f' if self.swap else '<f'
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += 4
        return v

    def f64(self):
        fmt = '>d' if self.swap else '<d'
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += 8
        return v


def parse_message(data, pos=0):
    """Parser de BMessage en formato R5 o Haiku nativo."""
    r = Reader(data, pos)
    magic = r.read(4)
    if magic == b'1BOF':
        r.swap = False
        r.u32()  # checksum
        flat_size = r.i32()
        what = r.u32()
        flags = r.u8()
        if flags & 0x02:
            r.i32()
        if flags & 0x04:
            r.i32(), r.i32(), r.i32()
            r.u8(), r.u8(), r.u8(), r.u8()
        fields = []
        while True:
            fflags = r.u8()
            if not (fflags & 0x01):
                break
            fixed = bool(fflags & 0x04)
            mini = bool(fflags & 0x02)
            single = bool(fflags & 0x08)
            typ = fourcc(r.u32())
            count = 1 if single else (r.u8() if mini else r.i32())
            size = r.u8() if mini else r.i32()
            nlen = r.u8()
            name = r.read(nlen).decode('utf-8', 'replace')
            blob = r.read(size)
            items = []
            if fixed:
                item_size = size // count if count else 0
                for i in range(count):
                    items.append(blob[i * item_size:(i + 1) * item_size])
            else:
                p = 0
                for _ in range(count):
                    item_size = struct.unpack_from('>i' if r.swap else '<i', blob, p)[0]
                    p += 4
                    items.append(blob[p:p + item_size])
                    p += PAD8(item_size + 4) - 4
            fields.append({'flags': fflags, 'type': typ, 'count': count,
                           'name': name, 'items': items})
        return {'what': fourcc(what), 'what_code': what, 'flags': flags,
                'fields': fields, 'size': flat_size, 'end': r.p}

    if magic in (b'HMF1', b'1FMH'):
        r.swap = (magic == b'1FMH')
        u32 = lambda: r.u32()
        i32 = lambda: r.i32()
        # message_header de 68 bytes (incluye hash table de 5)
        what = u32()
        flags = u32()
        i32(); i32(); i32(); i32(); i32(); i32()  # target, specifier, area, reply
        data_size = u32()
        field_count = u32()
        hash_size = u32()
        for _ in range(hash_size):
            i32()
        headers = []
        for _ in range(field_count):
            fflags = r.u16()
            nlen = r.u16()
            typ = fourcc(r.u32())
            count = u32()
            fsize = u32()
            offset = u32()
            next_field = i32()
            headers.append({'flags': fflags, 'name_length': nlen, 'type': typ,
                            'count': count, 'size': fsize, 'offset': offset,
                            'next': next_field})
        data_start = r.p
        fields = []
        for h in headers:
            base = data_start + h['offset']
            name = data[base:base + h['name_length']].split(b'\0')[0].decode('utf-8', 'replace')
            p = base + h['name_length']
            items = []
            if h['flags'] & 0x02:  # fixed size
                item_size = h['size'] // h['count'] if h['count'] else 0
                for i in range(h['count']):
                    items.append(data[p + i * item_size:p + (i + 1) * item_size])
            else:
                for _ in range(h['count']):
                    item_size = struct.unpack_from('>I' if r.swap else '<I', data, p)[0]
                    p += 4
                    items.append(data[p:p + item_size])
                    p += item_size
            fields.append({'flags': h['flags'], 'type': h['type'],
                           'count': h['count'], 'name': name, 'items': items})
        return {'what': fourcc(what), 'what_code': what, 'flags': flags,
                'fields': fields, 'size': data_size,
                'end': data_start + data_size}

    raise ValueError('magic de BMessage desconocido %r en %d' % (magic, pos))


def field(msg, name):
    return next((f for f in msg['fields'] if f['name'] == name), None)


def field_item(msg, name, index=0, default=None):
    f = field(msg, name)
    if not f or index >= len(f['items']):
        return default
    return f['items'][index]


def f32_item(msg, name, index=0, default=0.0):
    raw = field_item(msg, name, index)
    if raw is None:
        return default
    return struct.unpack('<f', raw)[0]


def f64_item(msg, name, index=0, default=0.0):
    raw = field_item(msg, name, index)
    if raw is None:
        return default
    return struct.unpack('<d', raw)[0]


def i32_item(msg, name, index=0, default=0):
    raw = field_item(msg, name, index)
    if raw is None:
        return default
    return struct.unpack('<i', raw)[0]


def bpoint(raw):
    return struct.unpack('<2f', raw)


def fmt(v):
    if abs(v) < 1e-6:
        v = 0.0
    s = ('%.4f' % v).rstrip('0').rstrip('.')
    return s if s not in ('', '-0') else '0'


def color_from_int(v):
    r = v & 0xff
    g = (v >> 8) & 0xff
    b = (v >> 16) & 0xff
    a = (v >> 24) & 0xff
    return r, g, b, a


def inv_affine(m):
    a, b, c, d, e, f = m
    det = a * d - b * c
    if abs(det) < 1e-12:
        return (1, 0, 0, 1, 0, 0)
    ia = d / det
    ib = -b / det
    ic = -c / det
    id = a / det
    ie = (c * f - d * e) / det
    iff = (b * e - a * f) / det
    return ia, ib, ic, id, ie, iff


class Icon:
    def __init__(self, data):
        if data[:4] == b'IMSG':
            data = data[4:]
        self.root = parse_message(data)
        self.paths = self._read_paths()
        self.styles = self._read_styles()
        self.shapes = self._read_shapes()

    def _read_paths(self):
        holder = parse_message(field_item(self.root, 'paths'))
        items = field(holder, 'path')['items'] if field(holder, 'path') else []
        paths = []
        for it in items:
            msg = parse_message(it)
            pts = []
            points = field(msg, 'point')['items']
            ins = field(msg, 'point in')['items']
            outs = field(msg, 'point out')['items']
            for p, pi, po in zip(points, ins, outs):
                pts.append((bpoint(p), bpoint(pi), bpoint(po)))
            paths.append({
                'name': field_item(msg, 'name', default=b'').split(b'\0')[0].decode('utf-8', 'replace'),
                'points': pts,
                'closed': bool(field_item(msg, 'path closed', default=b'\0')[0]),
            })
        return paths

    def _read_gradient(self, msg):
        matrix = (1, 0, 0, 1, 0, 0)
        raw = field_item(msg, 'transformation')
        if raw and len(raw) == 48:
            matrix = struct.unpack('<6d', raw)
        stops = []
        colors = field(msg, 'color')['items'] if field(msg, 'color') else []
        offsets = field(msg, 'offset')['items'] if field(msg, 'offset') else []
        for col, off in zip(colors, offsets):
            value = struct.unpack('<I', col)[0]
            stops.append((struct.unpack('<f', off)[0], color_from_int(value)))
        return {
            'type': i32_item(msg, 'type'),
            'matrix': matrix,
            'stops': stops,
            'interpolation': i32_item(msg, 'interpolation', default=1),
            'inherit': bool(field_item(msg, 'inherit transformation', default=b'\1')[0]),
        }

    def _read_styles(self):
        holder = parse_message(field_item(self.root, 'styles'))
        items = field(holder, 'style')['items'] if field(holder, 'style') else []
        styles = []
        for it in items:
            msg = parse_message(it)
            color = color_from_int(struct.unpack('<I', field_item(msg, 'color'))[0])
            gradient = None
            g = field_item(msg, 'gradient')
            if g:
                gradient = self._read_gradient(parse_message(g))
            styles.append({
                'name': field_item(msg, 'name', default=b'').split(b'\0')[0].decode('utf-8', 'replace'),
                'color': color,
                'gradient': gradient,
            })
        return styles

    def _read_transformer(self, msg):
        kind = fourcc(msg['what_code'])
        tr = {'kind': kind}
        if kind == 'strk' or kind == 'cntr':
            tr['cap'] = i32_item(msg, 'line cap')
            tr['join'] = i32_item(msg, 'line join')
            tr['width'] = f64_item(msg, 'width')
            tr['miter'] = f64_item(msg, 'miter limit', default=4)
        elif kind == 'affn':
            raw = field_item(msg, 'matrix')
            if raw and len(raw) == 48:
                tr['matrix'] = struct.unpack('<6d', raw)
        elif kind == 'prsp':
            raw = field_item(msg, 'matrix')
            if raw:
                tr['matrix'] = raw
        return tr

    def _read_shapes(self):
        holder = parse_message(field_item(self.root, 'shapes'))
        items = field(holder, 'shape')['items'] if field(holder, 'shape') else []
        shapes = []
        for it in items:
            msg = parse_message(it)
            raw = field_item(msg, 'transformation')
            matrix = struct.unpack('<6d', raw) if raw and len(raw) == 48 else (1, 0, 0, 1, 0, 0)
            path_refs = [struct.unpack('<i', x)[0] for x in field(msg, 'path ref')['items']] if field(msg, 'path ref') else []
            transformers = []
            tf = field(msg, 'transformer')
            if tf:
                transformers = [self._read_transformer(parse_message(x)) for x in tf['items']]
            shapes.append({
                'style': i32_item(msg, 'style ref'),
                'paths': path_refs,
                'matrix': matrix,
                'transformers': transformers,
                'name': field_item(msg, 'name', default=b'').split(b'\0')[0].decode('utf-8', 'replace'),
                'hinting': bool(field_item(msg, 'hinting', default=b'\0')[0]),
            })
        return shapes


def path_to_d(path):
    pts = path['points']
    if not pts:
        return ''
    d = ['M %s %s' % (fmt(pts[0][0][0]), fmt(pts[0][0][1]))]
    for i in range(1, len(pts)):
        p_out = pts[i - 1][2]
        p_in = pts[i][1]
        p = pts[i][0]
        if p_out == pts[i - 1][0] and p_in == p:
            d.append('L %s %s' % (fmt(p[0]), fmt(p[1])))
        else:
            d.append('C %s %s %s %s %s %s' % (
                fmt(p_out[0]), fmt(p_out[1]), fmt(p_in[0]), fmt(p_in[1]),
                fmt(p[0]), fmt(p[1])))
    if path['closed']:
        p_out = pts[-1][2]
        p_in = pts[0][1]
        p = pts[0][0]
        if p_out != pts[-1][0] or p_in != p:
            d.append('C %s %s %s %s %s %s' % (
                fmt(p_out[0]), fmt(p_out[1]), fmt(p_in[0]), fmt(p_in[1]),
                fmt(p[0]), fmt(p[1])))
        d.append('Z')
    return ' '.join(d)


def gradient_def(g, idx):
    gid = 'grad%d' % idx
    inv = inv_affine(g['matrix'])
    gtransform = 'gradientTransform="matrix(%s)"' % ' '.join(fmt(v) for v in inv)
    stops = []
    for off, (r, gg, b, a) in g['stops']:
        stops.append('<stop offset="%s" stop-color="#%02x%02x%02x" stop-opacity="%s"/>' % (
            fmt(off), r, gg, b, fmt(a / 255.0)))
    if g['type'] == 1:
        head = '<radialGradient id="%s" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="64" %s>' % (gid, gtransform)
        tail = '</radialGradient>'
    elif g['type'] == 0:
        head = '<linearGradient id="%s" gradientUnits="userSpaceOnUse" x1="-64" y1="0" x2="64" y2="0" %s>' % (gid, gtransform)
        tail = '</linearGradient>'
    else:
        # Aproximacion radial para diamond/conic/xy
        head = '<radialGradient id="%s" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="64" %s>' % (gid, gtransform)
        tail = '</radialGradient>'
    return head + ''.join(stops) + tail, gid


def convert(data):
    icon = Icon(data)
    defs = []
    body = []
    gradient_ids = {}

    def style_paint(style_index):
        st = icon.styles[style_index] if 0 <= style_index < len(icon.styles) else None
        if not st:
            return '#888888', '1'
        if st['gradient']:
            key = style_index
            if key not in gradient_ids:
                definition, gid = gradient_def(st['gradient'], len(defs))
                defs.append(definition)
                gradient_ids[key] = gid
            return 'url(#%s)' % gradient_ids[key], '1'
        r, g, b, a = st['color']
        return '#%02x%02x%02x' % (r, g, b), fmt(a / 255.0)

    for shape in icon.shapes:
        d = ' '.join(path_to_d(icon.paths[i]) for i in shape['paths'] if 0 <= i < len(icon.paths))
        if not d:
            continue

        paint, opacity = style_paint(shape['style'])
        stroke = next((t for t in shape['transformers'] if t['kind'] in ('strk', 'cntr')), None)
        affine = None
        for t in shape['transformers']:
            if t['kind'] == 'affn':
                affine = t['matrix']

        matrix = shape['matrix']
        if affine:
            a1, b1, c1, d1, e1, f1 = matrix
            a2, b2, c2, d2, e2, f2 = affine
            matrix = (a1 * a2 + c1 * b2, b1 * a2 + d1 * b2,
                      a1 * c2 + c1 * d2, b1 * c2 + d1 * d2,
                      a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1)

        attrs = ['d="%s"' % d]
        if stroke and stroke['width'] > 0:
            attrs.append('fill="none"')
            attrs.append('stroke="%s"' % paint)
            attrs.append('stroke-opacity="%s"' % opacity)
            attrs.append('stroke-width="%s"' % fmt(stroke['width']))
            cap = {0: 'butt', 1: 'square', 2: 'round'}.get(stroke.get('cap', 0), 'butt')
            join = {0: 'miter', 1: 'miter', 2: 'round', 3: 'bevel', 4: 'miter'}.get(stroke.get('join', 0), 'miter')
            attrs.append('stroke-linecap="%s"' % cap)
            attrs.append('stroke-linejoin="%s"' % join)
            attrs.append('stroke-miterlimit="%s"' % fmt(max(1.0, stroke.get('miter', 4))))
        else:
            attrs.append('fill="%s"' % paint)
            if opacity != '1':
                attrs.append('fill-opacity="%s"' % opacity)

        transform = ''
        if matrix != (1, 0, 0, 1, 0, 0):
            transform = ' transform="matrix(%s)"' % ' '.join(fmt(v) for v in matrix)
        body.append('<path %s%s/>' % (' '.join(attrs), transform))

    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">']
    if defs:
        out.append('<defs>%s</defs>' % ''.join(defs))
    out.extend(body)
    out.append('</svg>')
    return '\n'.join(out)


def main():
    if len(sys.argv) < 3:
        print('uso: hvif_to_svg.py entrada salida.svg')
        return 1
    data = open(sys.argv[1], 'rb').read()
    svg = convert(data)
    os.makedirs(os.path.dirname(os.path.abspath(sys.argv[2])), exist_ok=True)
    open(sys.argv[2], 'w', encoding='utf-8').write(svg)
    return 0


if __name__ == '__main__':
    sys.exit(main())
