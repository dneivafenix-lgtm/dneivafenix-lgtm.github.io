// Restaurar por cima de um bebé com o mesmo identificador local não transfere o tema.
const fs = require('node:fs');
const { open, state, saved, ok } = require('./lib');
module.exports = async ({ browser, base }) => {
  const p = await open(browser, base, { st: state({ nuvemVoice: false }, 1), wait: 350, ctx: { reducedMotion: 'reduce' },
    init: `if (!sessionStorage.getItem('perfil-inicial')) {
      sessionStorage.setItem('perfil-inicial', '1');
      localStorage.setItem('pn-nuvem-me', JSON.stringify({ choice: { version: 1, at: Date.now(), lang: 'pt' } }));
      localStorage.setItem('pn-descanso', '1');
    }` });
  p.setDefaultTimeout(7500);
  const act = text => p.locator('#sheet button', { hasText: text }).first().click();
  const me = () => p.evaluate(() => JSON.parse(localStorage.getItem('pn-nuvem-me') || '{}'));
  try {
    await p.locator('#tabs button').last().click(); await p.locator('.cdopen').click();
    await p.locator('.cdtopic').selectOption('sing'); await p.locator('.cdplan').click();
    await p.keyboard.press('Escape');
    await p.locator('main button', { hasText: 'Exportar cópia' }).first().click();
    await act('Criar ZIP sem proteção');
    const next = p.waitForEvent('download'); await act('Descarregar ficheiro');
    const zip = fs.readFileSync(await (await next).path());
    await act('Já guardei');
    ok(zip.includes('dados.json') && !['pn-descanso','wishes','pn-nuvem-me','sing"'].some(s => zip.includes(s)) &&
      (await me()).wishes?.[0].topic === 'sing', 'a cópia deixa as escolhas locais no aparelho de origem');
    await p.locator('main input[type=file][accept*=".zip"]').setInputFiles({ name: 'ensaio.zip', mimeType: 'application/zip', buffer: zip });
    await p.locator('#sheet').getByText(/Cópia verificada/).first().waitFor();
    ok((await me()).wishes?.length === 1, 'a pré-visualização não altera o Caderno');
    await act('Substituir o diário'); await p.locator('#sheet').getByText(/Diário recuperado/).first().waitFor();
    const restored = await me();
    ok(restored.off && !restored.choice && !restored.wishes, 'a importação retira a autorização e o tema antes de recarregar');
    await p.reload();
    ok(JSON.stringify(await me()) === JSON.stringify(restored), 'reabrir não altera as escolhas recuperadas');
    ok((await me()).off && !(await me()).wishes, 'após substituição, o Caderno não retoma o tema anterior');
    ok((await saved(p)).babies[0].log.length === 1 && await p.locator('.restbtn').getAttribute('aria-pressed') === 'true',
      'a refeição regressa e a preferência de silêncio continua ativa');
    ok(!p.errs.length, 'sem erros ' + p.errs.join(' | '));
  } finally { await p.context().close(); }
};
