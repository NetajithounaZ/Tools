/**
 * Pure TypeScript, zero-dependency ZIP archive generator (Store method 0 with CRC32).
 * Produces standard PKZIP files accepted by macOS, Windows, Linux, and browsers.
 */

export interface ZipEntryInput {
  filename: string;
  content: string;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUint16LE(view: DataView, offset: number, val: number): void {
  view.setUint16(offset, val & 0xffff, true);
}

function writeUint32LE(view: DataView, offset: number, val: number): void {
  view.setUint32(offset, val >>> 0, true);
}

export function buildZipArchive(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.filename);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lhView = new DataView(localHeader.buffer);
    writeUint32LE(lhView, 0, 0x04034b50); // Local file header signature
    writeUint16LE(lhView, 4, 20); // Version needed to extract (2.0)
    writeUint16LE(lhView, 6, 0x0800); // UTF-8 filename flag
    writeUint16LE(lhView, 8, 0); // Compression method: 0 (store)
    writeUint16LE(lhView, 10, 0); // Mod time
    writeUint16LE(lhView, 12, 0x5421); // Mod date
    writeUint32LE(lhView, 14, crc);
    writeUint32LE(lhView, 18, dataBytes.length);
    writeUint32LE(lhView, 22, dataBytes.length);
    writeUint16LE(lhView, 26, nameBytes.length);
    writeUint16LE(lhView, 28, 0); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const chView = new DataView(centralHeader.buffer);
    writeUint32LE(chView, 0, 0x02014b50); // Central directory signature
    writeUint16LE(chView, 4, 20); // Version made by
    writeUint16LE(chView, 6, 20); // Version needed
    writeUint16LE(chView, 8, 0x0800); // UTF-8 flag
    writeUint16LE(chView, 10, 0); // Store
    writeUint16LE(chView, 12, 0); // Mod time
    writeUint16LE(chView, 14, 0x5421); // Mod date
    writeUint32LE(chView, 16, crc);
    writeUint32LE(chView, 20, dataBytes.length);
    writeUint32LE(chView, 24, dataBytes.length);
    writeUint16LE(chView, 28, nameBytes.length);
    writeUint16LE(chView, 30, 0); // Extra length
    writeUint16LE(chView, 32, 0); // Comment length
    writeUint16LE(chView, 34, 0); // Disk number
    writeUint16LE(chView, 36, 0); // Internal attrs
    writeUint32LE(chView, 38, 0); // External attrs
    writeUint32LE(chView, 42, offset); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);

  // End of Central Directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  writeUint32LE(eocdView, 0, 0x06054b50); // EOCD signature
  writeUint16LE(eocdView, 4, 0); // Disk number
  writeUint16LE(eocdView, 6, 0); // Start disk
  writeUint16LE(eocdView, 8, entries.length);
  writeUint16LE(eocdView, 10, entries.length);
  writeUint32LE(eocdView, 12, centralSize);
  writeUint32LE(eocdView, 16, offset);
  writeUint16LE(eocdView, 20, 0); // Comment length

  const totalLength = offset + centralSize + eocd.length;
  const archive = new Uint8Array(totalLength);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  return archive;
}
