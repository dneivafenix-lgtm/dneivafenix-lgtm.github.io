// Só para o protocolo anterior. O teste de privacidade da versão distribuída usa config.js sem alteração.
const fs = require('fs');
const config = fs.readFileSync(require.resolve('../config.js'), 'utf8');
module.exports = async ctx => {
  await ctx.route('**/config.js', route => route.fulfill({
    contentType: 'application/javascript', body: config + '\nwindow.DiaryConfig.account.diaryUpload = true;'
  }));
};
