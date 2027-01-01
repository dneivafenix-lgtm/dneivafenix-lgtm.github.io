const { open, state, saved, ok } = require('./lib');
const {isDeepStrictEqual:same}=require('node:util');
module.exports = async({ browser, base }) => {
  for (const [lang, width, props] of [['pt',390,{}],['es',375,{}],['fr',320,{}],['en',370,{}],
    ['es',375,{birth:'2025-11-05'}],['pt',360,{premature:true}],['pt',375,{avoid:['gluten']}],['pt',375,{birth:'2026-10-14'}]]) {
    const st=state({lang,nuvemVoice:false},0);
    Object.assign(st.babies[0],{birth:''},props);
    const p=await open(browser,base,{st,time:new Date('2026-12-30T12:15:00Z'),wait:260,ctx:{locale:lang,viewport:{width,height:667}, reducedMotion:'reduce'}});
    try {
      p.setDefaultTimeout(5200);
      const q=sel=>p.locator(sel), btn=q('#view .kitchenTry:visible');
      const check=(v,s)=>ok(v,lang+' · '+s);
      await q('#tabs button').nth(2).click();await q('#view .stockOpen').waitFor();
      const before=await saved(p);
      await p.context().setOffline(true);
      if (!Object.keys(props).length) {
        await btn.press('Enter');
        const trial=q('#sheet .tryKitchen');
        check(await trial.isVisible() && await q('#sheet .tryAvailable').count()===2 && await trial.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'exemplo sem idade, duas quantidades e largura');
        await q('.tryAvailable').first().press('Space');
        check((await q('.tryAvailable[aria-pressed=true]').count())===1,'uma escolha temporária');
        await q('.tryWeek').click();
        check(await q('.demoWeekMeal').count()===7,'sete dias fictícios');
        await q('.demoWeekTabs [data-segment=shop]').click();
        check(await q('.demoWeekBoard .shopline input:checked').count()===1,'quantidade exata marcada nas compras');
        await q('.demoWeekTabs [data-segment=plan]').click();await q('.demoWeekSwap').first().click();
        await q('.demoWeekTabs [data-segment=shop]').click();
        check(await q('.demoWeekBoard .shopline input:checked').count()===0,'sai o prato e sai a linha');
        await q('#sheet .sheethead .x').click();await q('#sheet[open]').waitFor({state:'detached'});
        await q('#view .stockOpen').click();
        check(await btn.isVisible() && await q('.stockResult').count()===0,'sem perfil só há exemplo, sem resultados pessoais');
        await btn.click();
        check(await q('.tryAvailable[aria-pressed=true]').count()===0,'o exemplo reabre limpo');
      } else if (lang==='es') {
        await q('#view .stockCatalogue .chips button').first().click();
        const f=q('#view input.search').first();
        for(const [term,match] of [['batata','boniato'],['brécol','brócoli'],['palta','aguacate'],['banana','plátano'],['zapallo','calabaza']]){
          await f.fill(term);const ids=()=>q('#view .rlist .rname').allTextContents();
          const names=await ids(); await f.fill(match);check(names.length&&same(names,await ids()),'pesquisa equivalente · '+term);
        }
        await q('#view .stockOpen').click();
        await q('#view .stockSearch').fill('batata');
        check(await q('.stockPick[data-food=sweetpotato]').isVisible(),'variante espanhola também na despensa');
        await q('#view .stockPair').click();
        check(await q('.stockRemove').count()===2 && await q('.stockResult').count()>0,'atalho usa dois ingredientes compatíveis');
      } else {
        check(!await btn.count(),'sem atalho de exemplo para perfil condicionado');
        await q('#view .stockOpen').click();
        check(!await btn.count() && !await q('.stockPair').count(),'sem combinações forçadas');
      }
      check(same(before,await saved(p)) && !p.errs.length,'diário inalterado e sem erros');
    } finally {await p.context().close();}
  }
};
