// Zips each build folder into release/ for uploading to the portals (index.html at the top level,
// forward-slash paths). No dependencies: a minimal ZIP writer using Node's zlib.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const builds = [
  ['dist', 'release/troll-trap-web.zip'],
  ['dist-crazygames', 'release/troll-trap-crazygames.zip'],
];

function files(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p, base) : [[p, path.relative(base, p).split(path.sep).join('/')]];
  });
}

function zip(dir, out) {
  const locals = [];
  const central = [];
  let offset = 0;
  for (const [abs, name] of files(dir)) {
    const data = fs.readFileSync(abs);
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = zlib.crc32(data);
    const nameBuf = Buffer.from(name, 'utf8');
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6);
    head.writeUInt16LE(8, 8); head.writeUInt32LE(0, 10); head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(comp.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26); head.writeUInt16LE(0, 28);
    locals.push(head, nameBuf, comp);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(0, 12);
    cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);
    offset += head.length + nameBuf.length + comp.length;
  }
  const cenSize = central.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cenSize, 12); end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.concat([...locals, ...central, end]));
  console.log(`${out}  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}

for (const [dir, out] of builds) {
  if (fs.existsSync(path.join(dir, 'index.html'))) zip(dir, out);
  else console.log(`skipped ${dir} (not built)`);
}
