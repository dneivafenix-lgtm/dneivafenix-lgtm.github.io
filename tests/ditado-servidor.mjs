// Exclusivo do servidor de ensaio. WAV em memória, entrada e saída por pipe.
// Os argumentos são constantes ou calculados pelo servidor. Nunca executar texto ditado.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { resident } from './ditado-gpu.mjs';

const maxBytes = 44 + 30 * 32000;
const sha = async file => {
  const hasher = createHash('sha256');
  for await (const chunk of createReadStream(file)) hasher.update(chunk);
  return hasher.digest('hex');
};

export function wavOK(data) {
  return Buffer.isBuffer(data) && data.length >= 44 + 3200 && data.length <= maxBytes && !(data.length % 2) &&
    data.toString('latin1', 0, 4) === 'RIFF' && data.readUInt32LE(4) === data.length - 8 &&
    data.toString('latin1', 8, 16) === 'WAVEfmt ' && data.readUInt32LE(16) === 16 &&
    data.readUInt16LE(20) === 1 && data.readUInt16LE(22) === 1 && data.readUInt32LE(24) === 16000 &&
    data.readUInt32LE(28) === 32000 && data.readUInt16LE(32) === 2 && data.readUInt16LE(34) === 16 &&
    data.toString('latin1', 36, 40) === 'data' && data.readUInt32LE(40) === data.length - 44;
}

// Normalizar só a grafia, sem tentar adivinhar nomes de alimentos ou comandos.
export function transcript(value) {
  const text = value.trim().replace(/\s+/gu, ' ').replace(/\b([Bb])ebê(s?)(?!\p{L})/gu, '$1ebé$2');
  if (/^(?:\[.*\]|\(.*\)|transcri[cç][aã]o em portugu[eê]s europeu\.?|português europeu\.?(?: conversa com a nuvem sobre o dia.*)?|legendas? (?:pela|por).*)$/iu.test(text)) return '';
  if (/[^\p{Script=Latin}\p{M}\p{P}\p{N}\s]|[ıİ]/u.test(text)) return '';
  return text;
}

export async function speechEngine() {
  const fast = await resident(sha);
  if (fast) {
    const transcribe = async (audio, signal) => {
      if (!wavOK(audio)) throw new Error('Formato inválido');
      return transcript(await fast(audio, signal));
    };
    transcribe.close = fast.close;
    transcribe.model = 'Whisper Large v3 Turbo · GPU';
    return transcribe;
  }
  const binary = resolve('ditado/b5907/Release/whisper-cli.exe');
  const model = resolve('ditado/ggml-small-q5_1.bin');
  try {
    if (await sha(binary) !== '5d6dfed3346283b7deda6059540903c9fcffb438bdb9691dbbef8703215e74ab' ||
        await sha(model) !== 'ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb') return null;
  } catch { return null; }
  return (audio, signal) => new Promise((resolveText, reject) => {
    signal.throwIfAborted();
    if (!wavOK(audio)) return reject(new Error('Formato inválido'));
    const args = ['-m', model, '-l', 'pt', '-t', '5', '-ng', '-np', '-nt', '-nf', '-bs', '2', '-bo', '2',
      '--prompt', 'Transcrição em português europeu.', '-otxt', '-of', '-', '-f', '-'];
    const process = spawn(binary, args, { windowsHide: true, signal, stdio: ['pipe', 'pipe', 'ignore'] });
    let text = '';
    process.stdout.setEncoding('utf8');
    process.stdout.on('data', chunk => {
      text += chunk;
      if (text.length > 2000) process.kill();
    });
    process.once('error', reject);
    process.stdin.once('error', () => process.kill());
    process.once('close', code => {
      if (code !== 0 || signal.aborted) return reject(new Error('Ditado interrompido'));
      resolveText(transcript(text));
    });
    process.stdin.end(audio);
  });
}

export function speechRoute(transcribe) {
  let active = false;
  return async (req, res, host, send) => {
    if (req.method !== 'POST' || req.headers.origin !== 'http://' + host ||
        req.headers['content-type'] !== 'audio/wav' || req.headers['x-petit-nuvem'] !== 'ditado-local') return send(403);
    if (!transcribe) return send(503);
    if (active) return send(429);
    if (Number(req.headers['content-length']) > maxBytes) return send(413);
    active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15500);
    res.once('close', () => controller.abort());
    const parts = [];
    let audio;
    try {
      let size = 0;
      for await (const part of req) {
        size += part.length;
        if (size > maxBytes) return send(413);
        parts.push(part);
      }
      audio = Buffer.concat(parts);
      if (!wavOK(audio)) return send(400);
      let loud = 0;
      for (let i = 44; i < audio.length && loud < 200; i += 2) {
        if (Math.abs(audio.readInt16LE(i)) > 200) loud++;
      }
      const text = loud >= 200 ? await transcribe(audio, controller.signal) : '';
      if (controller.signal.aborted || typeof text !== 'string') return send(503);
      return send(200, JSON.stringify({ text }));
    } catch { return send(503); }
    finally {
      clearTimeout(timeout);
      audio?.fill(0);
      for (const part of parts) part.fill(0);
      active = false;
    }
  };
}
