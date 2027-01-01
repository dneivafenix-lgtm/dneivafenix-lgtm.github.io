// Prévia Windows no MSI. Uma ligação privada por pipes, sem abrir outra porta.
// O auxiliar mantém os pesos na placa gráfica e deita fora o estado de cada frase.
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';

const files = [
  ['cuda5907/Release/pn-voz.exe', '1c930e56993e557c3858edf2a870cd00b3e1482d56f551cc973419afdc05bec9'],
  ['cuda5907/Release/whisper.dll', 'c7d9775804955884e1a12bb2cdefb92d66150e5ddd15fee9d665737cc380c842'],
  ['cuda5907/Release/ggml-cpu-x64.dll', '62e8f400b01dcaba5a4ec263dff7d225a290d2b6c487fbb8f180c8788bd409b8'],
  ['cuda5907/Release/ggml-cuda.dll', '8d3577a656c3cee098d59f607feb979f88b92512a7c07d58c928db40a92fcdff'],
  ['cuda5907/Release/ggml.dll', '2f78d9b76139cec82e8b6e039e5e79167bd3f51382fd69032969b8b0d701fffe'],
  ['cuda5907/Release/ggml-base.dll', 'b54a7ed111effca72ed1b9b06b826a246441539f05c54077c2358d32201ac25c'],
  ['cuda5907/Release/cublas64_12.dll', 'e40202fe4223c1cd2d2dce7beec59e1ed61c7801bd827309183be9b50e358f4c'],
  ['cuda5907/Release/cublasLt64_12.dll', '2a896460bef60ed57ef32b0875812f355a6984e671d638bb632f5e8c1d7a831f'],
  ['cuda5907/Release/cudart64_12.dll', 'd28e42265da7462162a54da6b7a99ea4fa2caf8139d862bb500db875d0b32dfc'],
  ['cuda5907/Release/nvrtc-builtins64_124.dll', '79888dba26c51475ea21fc7b47d2b9dd5b1ffaecc8e5ea22a49fa5f5a722eb43'],
  ['cuda5907/Release/nvrtc64_120_0.dll', '3aa3cd8aa10437e212760c0e1ed730807811ec3bc330216dbfde4b26211d2243'],
  ['ggml-large-v3-turbo-q5_0.bin', '394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2']
];

export async function resident(sha) {
  const cwd = resolve('ditado');
  try {
    for (const [file, hash] of files) if (await sha(resolve(cwd, file)) !== hash) return null;
  } catch { return null; }

  let slot;
  function launch() {
    const child = spawn(resolve(cwd, files[0][0]), [], {
      cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore']
    });
    const worker = slot = { child, pending: null };
    const close = () => {
      if (slot === worker) slot = null;
      worker.pending?.reject(new Error('Ditado interrompido'));
      if (child.exitCode == null && !child.killed) child.kill();
    };
    worker.close = close;
    const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });
    child.once('error', close);
    child.stdin.once('error', close);
    lines.once('close', close);
    lines.on('line', text => {
      if (slot !== worker || !worker.pending || text.length > 2000) return close();
      worker.pending.resolve(text);
    });
    return worker;
  }

  // Não reutilizar o processo se uma transcrição for cancelada. Uma resposta
  // tardia nunca pode chegar à frase seguinte, mesmo após uma troca de perfil.
  function receive(worker, signal, pcm) {
    return new Promise((resolve, reject) => {
      signal.throwIfAborted();
      if (worker.pending) throw new Error('Ditado ocupado');
      const finish = callback => value => {
        worker.pending = null;
        signal.removeEventListener('abort', worker.close);
        callback(value);
      };
      worker.pending = { resolve: finish(resolve), reject: finish(reject) };
      signal.addEventListener('abort', worker.close, { once: true });
      if (pcm) {
        const size = Buffer.alloc(4);
        size.writeUInt32LE(pcm.length);
        worker.child.stdin.write(size);
        worker.child.stdin.write(pcm);
      }
    });
  }

  async function start() {
    const worker = launch();
    if (await receive(worker, AbortSignal.timeout(14000)) !== 'ready') {
      worker.close();
      throw new Error('Ditado indisponível');
    }
    return worker;
  }
  try { await start(); } catch { return null; }
  const transcribe = async (audio, signal) => {
    const worker = slot || await start();
    return receive(worker, signal, audio.subarray(44));
  };
  transcribe.close = () => slot?.close();
  return transcribe;
}
