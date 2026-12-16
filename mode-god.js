/* Mode God — outils locaux de l'application. Aucun accès serveur n'est accordé par ce panneau. */
;(function installerModeGod(projet) {
  'use strict'
  if (typeof document === 'undefined' || window.modeGodAtelier) return
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) || location.protocol === 'file:' || projet.local === true
  const demonstration = Array.isArray(projet.exemples) && projet.exemples.length > 0
  const cle = 'mode-god.' + projet.id + '.interface.v1'
  const defaut = { theme:'Origine', police:'Origine', echelle:100, rayon:0 }
  const themes = {
    Origine:['var(--fond)','var(--ac)','var(--texte)'], Nuit:['#1c1c26','#b59cfa','#faf7ff'],
    Ivoire:['#faf8f4','#7139cf','#211d18'], Contraste:['#000000','#ffdb34','#ffffff']
  }
  const polices = { Origine:'inherit', Moderne:'system-ui,sans-serif', Classique:'Georgia,serif', Mono:'ui-monospace,monospace' }
  function valider(v) {
    return {
      theme:Object.hasOwn(themes,v?.theme) ? v.theme : defaut.theme,
      police:Object.hasOwn(polices,v?.police) ? v.police : defaut.police,
      echelle:Math.min(135,Math.max(85,Number(v?.echelle)||100)),
      rayon:Math.min(28,Math.max(0,Number(v?.rayon)||0))
    }
  }
  let garde = {...defaut}
  try { garde = valider(JSON.parse(localStorage.getItem(cle))) } catch {}
  let brouillon = {...garde}, ouverture, declencheur, page, essai=false, choix=0, retour, geste, retenir=false, minuterie, message, pont={}, autorisation=false
  const media = matchMedia('(max-width: 700px)')
  const toucher = matchMedia('(pointer: coarse) and (hover: none)')
  const compact = () => media.matches || toucher.matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.maxTouchPoints>1 && (navigator.platform==='MacIntel'||navigator.userAgent.includes('Macintosh')))
  const style = document.createElement('style')
  const hote = document.createElement('div')
  hote.dataset.modeGodAtelier = projet.id
  const ombre = hote.attachShadow({mode:'open'})
  const dessin = document.createElement('style')
  dessin.textContent = ":host{all:initial}\n*{box-sizing:border-box}\ndialog{color:var(--texte);background:var(--fond);font:500 14px/1.35 var(--police);position:fixed;inset:0;width:min(648px,96vw);max-width:100%;height:fit-content;max-height:min(94dvh,850px);padding:0;margin:auto;overflow:hidden;border:0;border-radius:var(--rayon);box-shadow:0 12px 64px rgb(0 0 0 / 22%);overscroll-behavior:contain}\ndialog::backdrop{background:rgb(0 0 0 / 43%)}\ndialog[open]{display:flex}\nbutton,input,textarea,select{font:inherit;color:inherit;min-width:0}\nbutton,h2,.ligne{display:flex;align-items:center;gap:8px}\nbutton{border:1px solid var(--trait);background:transparent;justify-content:center;cursor:pointer;padding:9px 12px;min-height:42px;border-radius:var(--petit);font-weight:650;line-height:1.25}\nbutton:hover{border-color:var(--ac)}\n:focus-visible{outline:2px solid currentColor;outline-offset:2px}\nsvg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round;flex:none}\naside{display:flex;flex-direction:column;background:var(--rail);color:var(--sur-rail);flex:0 0 174px;padding:24px 12px 15px;overflow:auto;gap:26px}\nh2{font-family:var(--titre);font-size:22px;font-weight:750;margin:0;letter-spacing:-.04em}\nh2 svg{color:var(--ac);width:23px;height:23px}\naside h2{font-size:18px;padding:4px 8px;gap:11px}\naside h2 svg{color:var(--ornement)}\naside button,footer button{border:0;justify-content:flex-start;gap:10px;min-height:44px}\naside button:hover{background:color-mix(in srgb,var(--sur-rail) 9%,transparent)}\naside button[aria-pressed=true]{background:var(--actif);color:var(--sur-actif)}\naside .sortir{margin-top:auto}\nnav{display:grid;gap:6px}\nsection{min-width:0;flex:1;display:flex;flex-direction:column;min-height:0}\n.atelier section{min-height:min(489px,94dvh)}\n.ligne{justify-content:space-between}\nheader{padding:18px 22px 10px;flex:none}\n.fermer{border-radius:50%;background:var(--pale);color:var(--dim);border:0;width:38px;min-height:38px}\n.contenu{display:grid;align-content:start;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;gap:15px;overflow:auto;overscroll-behavior:contain;min-height:0;padding:8px 22px 22px;scrollbar-width:thin}\nlabel{display:grid;gap:6px;font-weight:650;font-size:13px;min-width:0}\nselect,textarea{width:100%;height:44px;font-size:14px;padding:10px 12px;border-radius:var(--petit);border:1px solid var(--trait);background:var(--fond);font-weight:500}\ntextarea{height:auto;min-height:54px;max-height:184px;resize:vertical;font:14px/1.55 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}\n.solution{background:var(--pale);color:var(--sur-pale);resize:none}\n.reglage{grid-template-columns:1fr auto}\noutput{color:var(--ac);font:600 13px ui-monospace,monospace}\ninput{width:100%;margin:0;accent-color:var(--ac);grid-column:1/-1}\n.apercu{display:flex;justify-content:space-between;align-items:center;min-height:94px;padding:14px 18px;gap:9px;border:1px solid var(--trait)}\n.apercu small{display:block;color:var(--ac);font:750 11px var(--police);letter-spacing:.08em;text-transform:uppercase}\n.apercu strong{display:block;letter-spacing:-.035em;overflow-wrap:anywhere;margin-top:5px}\n.touches{display:flex;flex:none;padding-right:4px}\n.touches b{display:grid;place-items:center;background:var(--ac);color:var(--inverse);font:700 19px ui-monospace,monospace;border-radius:10px;width:42px;height:41px;box-shadow:0 4px 0 color-mix(in srgb,var(--ac) 75%,#000);transform:rotate(12deg)}\n.touches b:first-child{background:var(--rail);color:var(--sur-rail);transform:rotate(-13deg) translateY(-4px);box-shadow:0 4px 0 color-mix(in srgb,var(--rail) 75%,black)}\n.themes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}\n.themes button{flex-direction:column-reverse;gap:6px;font-size:12px;padding:9px 0;color:var(--dim)}\n.themes button[aria-pressed=true]{color:var(--ac);border-color:var(--ac);background:color-mix(in srgb,var(--ac) 10%,var(--fond));font-weight:750}\ni{width:40px;height:13px;border-radius:4px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--texte) 20%,transparent)}\n.actions{flex-wrap:wrap}\n.actions button,.raccourcis button{flex:auto}\n.principal{background:var(--ac);border-color:transparent;color:var(--inverse)}\n.copier{color:var(--ac)}\np{font-size:13px;line-height:1.45;margin:0;color:var(--dim)}\np:empty{display:none}\n.interrupteur{width:48px;min-height:44px;border:0;padding:0;isolation:isolate;position:relative}\n.interrupteur:before,.interrupteur:after{content:'';position:absolute;border-radius:24px}\n.interrupteur:before{inset:8px 0;background:var(--dim)}\n.interrupteur:after{top:11px;left:3px;width:22px;height:22px;background:var(--fond)}\n.interrupteur[aria-checked=true]:before{background:var(--ac)}\n.interrupteur[aria-checked=true]:after{left:23px;background:var(--inverse)}\n.volet[open]{width:min(100%,540px);top:calc(var(--haut,0px) + var(--vh,100dvh));bottom:auto;transform:translateY(-100%);margin:0 auto;border-radius:var(--rayon) var(--rayon) 0 0;max-height:calc(var(--vh,100dvh) - 12px - env(safe-area-inset-top));padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);flex-direction:column}\n.volet:before{content:'';display:block;width:40px;height:4px;flex:none;border-radius:3px;margin:10px auto 0;background:color-mix(in srgb,var(--dim) 35%,var(--fond))}\n.volet section{flex:auto}\n.volet header{padding:7px 17px 5px}\n.volet .contenu{padding:6px 17px 13px;gap:12px}\n.volet button{min-height:44px}\n.volet .fermer{width:44px}\n.volet .solution{background:var(--rail);color:var(--sur-rail)}\n.volet select,.volet textarea{font-size:16px}\n.volet input{height:34px}\n.raccourcis button{background:var(--pale)}\n.raccourcis svg{color:var(--ac)}\nfooter{margin:0 16px;padding:4px 0 6px;flex:none;border-top:1px solid var(--trait);color:var(--dim)}\nfooter button{padding-inline:0}\nfooter .sortir{margin-left:auto}\n@media(max-width:405px){.actions button,.raccourcis button{padding-inline:8px;font-size:13px}.touches b{width:32px;height:34px}.themes button{font-size:11px}.volet .contenu{padding-inline:13px}}\n@media(max-width:350px){.themes{grid-template-columns:1fr 1fr}.actions button{flex:1 1 36%}.principal svg{display:none}}\n@media(prefers-reduced-motion:no-preference){.volet[open]{animation:monter .18s ease-out}@keyframes monter{from{transform:translateY(calc(-100% + 28px))}}}\n\naside{border-inline-end:1px solid var(--trait)}\n.apercu{background:var(--pale);color:var(--sur-pale)}\n.apercu strong{font-family:var(--titre)}\n.raccourcis button{color:var(--sur-pale)}\naside button:focus-visible{outline-color:var(--sur-rail)}\n"
  const fenetre = document.createElement('dialog')
  fenetre.setAttribute('aria-label','Mode God · '+projet.nom)
  dessin.textContent+="\ndialog[open][data-god-mobile]{\n  position:fixed;inset:auto;left:var(--god-x);top:var(--god-y);margin:0;\n  transform:none;animation:none;border-radius:var(--rayon)\n}\nheader,aside h2,.poignee{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}\nheader:active,aside h2:active,.poignee:active{cursor:grabbing}\n.volet:before{display:none}\n.volet .poignee{height:20px;display:grid;place-items:center;flex:none}\n.volet .poignee:before{content:'';height:4px;width:44px;background:var(--ac);border-radius:8px}\n.languette:not([hidden]){display:flex;position:fixed;z-index:2147483647;width:46px;height:68px;padding:0;\n  color:var(--inverse);background:var(--ac);border:1px solid var(--trait);font:700 13px var(--police);\n  border-radius:0 16px 16px 0;box-shadow:0 4px 18px rgb(0 0 0 / 24%);touch-action:manipulation}\n.languette[hidden]{display:none}\n.languette[data-bord=droite]{border-radius:16px 0 0 16px}\n.languette svg{width:24px;height:24px}\n.languette:focus-visible{outline-offset:-5px}\n"
  ombre.append(dessin,fenetre)
  const sel = '[data-mode-god-logo],[data-mode-god-name],[data-role="logo"],[data-role="marque"],[data-app-logo],[data-app-name],.brand,.logo,.wordmark,.dg-brand,.nav-logo,.app-logo,.app-brand,.brand-name,.brand-title,.site-logo,.site-title,.app-name,.logo-text,.oox-marque,[class^="brand_"],[class^="logo_"],[class*="__brand"],[class*="__logo"],[class*="_brand_"],[class*="_logo_"],header img[alt*="logo" i],header svg[aria-label*="logo" i]'+(projet.logo?', '+projet.logo:'')
  const normaliser=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
  const nomCourt=normaliser(projet.nom.split(' · ')[0])
  function marque(el){
    if(!(el instanceof Element)||el===hote||el.closest('textarea,input,select,[contenteditable=true]'))return null
    const source=el.closest(sel)
    if(source){
      const controle=el.closest('a,button,[role=button]')
      if(controle&&controle!==source&&source.contains(controle)&&!controle.matches(sel))return null
      return source
    }
    for(let n=el;n&&n!==document.body;n=n.parentElement){
      if(n.matches('dialog,main,section,nav,header,article,footer,aside'))break
      const texte=n.textContent?.trim()||''
      const titre=normaliser(n.getAttribute('alt')||n.getAttribute('aria-label')||'')
      if(nomCourt&&(titre===nomCourt||titre==='logo'+nomCourt||titre===nomCourt+'logo'||(texte.length<70&&normaliser(texte)===nomCourt)))return n
      if(n.matches('h1,h2,header a,nav a,header strong,[role=banner],header button,header img,nav img')&&nomCourt&&
        (normaliser(texte).includes(nomCourt)||titre.includes(nomCourt)))return n
    }
    return null
  }
// Le dialogue a son propre Shadow DOM. Résoudre les couleurs du produit
  // là où elles sont définies, puis les transmettre au panneau et à son aperçu.
  const sombre=matchMedia('(prefers-color-scheme: dark)')
  const tampon=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const rgb=val=>{
    if(!val || !CSS.supports('color',val) || /^(currentcolor|inherit|unset|initial)$/i.test(val))return
    if(!tampon)return
    tampon.clearRect(0,0,1,1)
    tampon.fillStyle=val
    tampon.fillRect(0,0,1,1)
    const [r,g,b,a]=tampon.getImageData(0,0,1,1).data
    return a>100?[r,g,b]:undefined
  }
  const couleur=v=>'rgb('+v.join(' ')+')'
  const intensite=v=>v.map(t=>t/255).reduce((sum,t,i)=>sum+[.2126,.7152,.0722][i]*(t<.04045?t/12.92:((t+.055)/1.055)**2.4),0)
  const contraste=(a,b)=>(Math.max(intensite(a),intensite(b))+.05)/(Math.min(intensite(a),intensite(b))+.05)
  const melange=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t))
  const blanc=[255,255,255], noir=[0,0,0]
  const encre=(fond,a,b)=>contraste(fond,a)>contraste(fond,b)?a:b
  function lisible(texte,fond,min=4.5) {
    if(contraste(texte,fond)>=min)return texte
    const extreme=encre(fond,noir,blanc)
    for(let i=1;i<=20;i++){
      const c=melange(texte,extreme,i/20)
      if(contraste(c,fond)>=min)return c
    }
    return extreme
  }
  let origine
  function paletteDuSite(){
    const doc=document.documentElement
    const contenu=document.querySelector('[data-mode-god-theme],#root>div,#app>div,.app-shell,.shell,main')||document.body
    const liste=[...new Set([contenu,document.body,doc])].map(el=>getComputedStyle(el))
    const valeur=(...noms)=>{
      for(const nom of noms)for(const css of liste){
        const brut=css.getPropertyValue('--'+nom).trim()
        if(!brut)continue
        const c=rgb(brut)||(/^[\d.]+(?:deg)?\s+[\d.]+%\s+[\d.]+%$/.test(brut)?rgb('hsl('+brut+')'):null)
        if(c)return c
      }
    }
    const decor=sel=>{
      const el=document.querySelector(sel)
      return el?getComputedStyle(el):null
    }
    const panneau=decor('.panel,.card,.carte,.surface,[data-panel],.content-card,article')
    const action=decor('button.primary,button.principal,button.btn-primary,.cta,[data-primary],button[type="submit"]')
    const marque=decor(sel)
    const texte=valeur('ink','text','fg','foreground','color-text-primary','text-primary','color-text','text-main','c-text','text-1','text-color')||rgb(liste[0].color)||noir
    const page=valeur('bg-page','bg','background','bg-primary','color-bg','bg-color','bg-main','page-bg','paper','base')||
      liste.map(c=>rgb(c.backgroundColor)).find(Boolean)||encre(texte,noir,blanc)
    const surface=valeur('surface','card','bg-code','bg-panel','color-panel-850','surface-1','bg-card','panel-bg','panel','bg-surface','surface-0','paper')||rgb(panneau?.backgroundColor)||page
    const fond=contraste(surface,texte)>=2?surface:page
    const accentMarque=[rgb(action?.backgroundColor),rgb(marque?.color),rgb(decor('h1')?.color),rgb(decor('a[href]')?.color)].find(c=>c&&Math.max(...c)-Math.min(...c)>30)
    let accent=valeur('accent','color-accent','primary','brand','color-primary','accent-color','accent-primary','primary-color','cyan','amber','blue','color-accent-trumpet','gold','brand-primary')||accentMarque||texte
    let rail=valeur('sidebar-bg','bg-sidebar','rail','plum','bg-console','color-panel-900')||rgb(decor('.sidebar,.rail,.side-nav,aside')?.backgroundColor)||page
    let pale=valeur('surface-2','bg-blueprint','surface-alt','card-alt','tint','bg-soft','bg-secondary')||page
    let enTete=marque?.fontFamily
    let rayon=Number.parseFloat(panneau?.borderTopLeftRadius||'')||Number.parseFloat(liste[0].getPropertyValue('--radius'))||16
    if(projet.nom==='Lumino Piano'){
      accent=valeur('green-ink')||accent
      return {fond,texte,pale,rail,accent,actif:valeur('yellow'),police:liste[0].fontFamily,enTete,rayon}
    }
    if(projet.nom==='Lua Escape'){accent=valeur('amber')||accent;rayon=3}
    if(projet.nom==='GRID Atlas'){accent=valeur('cyan')||accent;rayon=10}
    if(projet.id==='en-ligne-lira'){
      const nuit=sombre.matches
      return {fond:rgb(nuit?'#1c1917':'#fcf4e9'),pale:rgb(nuit?'#332b28':'#ffffff'),texte:rgb(nuit?'#fcf4e9':'#2b2b2b'),accent:rgb(nuit?'#f26158':'#c0392b'),actif:rgb('#f26158'),rail:rgb(nuit?'#332b28':'#fbd3ce'),police:'Roboto,system-ui,sans-serif',rayon:20}
    }
    if(projet.id==='en-ligne-ostara-legal')accent=rgb('#7e57c2')
    const typographie=liste[0].fontFamily
    if(!enTete||/icon|symbol|awesome|material/i.test(enTete))enTete=typographie
    return {fond,texte,accent,pale,rail,police:typographie,enTete,rayon}
  }
  function harmoniser(v,relire=false){
    if(!origine||relire)origine=paletteDuSite()
    const base=origine
    const choix=themes[v.theme]
    const normal=v.theme==='Origine'
    const fond=normal?base.fond:rgb(choix[0])
    const texte=lisible(normal?base.texte:rgb(choix[2]),fond)
    const accent=normal?base.accent:rgb(choix[1])
    let rail=normal?base.rail:fond
    let pale=normal?base.pale:fond
    if(contraste(rail,fond)<1.07)rail=melange(fond,texte,.07)
    if(contraste(pale,fond)<1.06||contraste(pale,texte)<3)pale=melange(fond,texte,.05)
    const barre=normal&&base.actif?base.actif:accent
    const actif=contraste(barre,rail)<1.6?lisible(barre,rail,2.4):barre
    const ac=lisible(accent,fond)
    const ecrire=(k,val)=>fenetre.style.setProperty('--'+k,Array.isArray(val)?couleur(val):val)
    ecrire('fond',fond);ecrire('texte',texte);ecrire('pale',pale)
    ecrire('dim',lisible(melange(texte,fond,.26),fond))
    ecrire('trait',melange(fond,texte,.21))
    ecrire('ac',ac);ecrire('inverse',encre(ac,noir,blanc))
    for(const k of ['ac','inverse','trait'])languette.style.setProperty('--'+k,fenetre.style.getPropertyValue('--'+k))
    ecrire('rail',rail);ecrire('sur-rail',lisible(texte,rail))
    ecrire('actif',actif);ecrire('sur-actif',encre(actif,noir,blanc))
    ecrire('sur-pale',lisible(texte,pale))
    ecrire('ornement',lisible(barre,rail,3))
    const police=v.police==='Origine'?base.police:polices[v.police]
    ecrire('police',police);ecrire('titre',v.police==='Origine'&&base.enTete?base.enTete:police)
    const rayon=v.rayon||Math.min(24,Math.max(3,base.rayon))
    ecrire('rayon',rayon+'px');ecrire('petit',Math.max(3,Math.round(rayon*.63))+'px')
    fenetre.style.colorScheme=intensite(fond)<.25?'dark':'light'
    const pastille=fenetre.querySelector('.themes button:first-child i')
    if(pastille)pastille.style.background='linear-gradient(to right,'+couleur(base.fond)+' 45%,'+couleur(base.accent)+' 45% 73%,'+couleur(base.texte)+' 73%)'
  }
  let attenteTheme
  function rafraichir(){
    if(!fenetre.open||brouillon.theme!=='Origine')return
    cancelAnimationFrame(attenteTheme)
    attenteTheme=requestAnimationFrame(()=>{if(fenetre.open&&brouillon.theme==='Origine')harmoniser(brouillon,true)})
  }
  const veille=new MutationObserver(rafraichir)
  function suivreTheme(){
    veille.disconnect()
    for(const el of new Set([document.documentElement,document.body,document.querySelector('#root,#app'),document.querySelector('[data-mode-god-theme],#root>div,#app>div,.app-shell,.shell,main')])){
      if(el)veille.observe(el,{attributes:true,attributeFilter:['class','style','data-theme','data-mode','data-color-scheme','data-ambiance','data-palette']})
    }
  }
  sombre.addEventListener('change',rafraichir)
  window.addEventListener('mode-god:theme',rafraichir)

  function appliquer(v) {
    const [fond,accent,texte]=themes[v.theme]
    let css=':is('+sel+'){cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none}'
    if (v.echelle!==100) css+='body > :not([data-mode-god-atelier],script,link,style){zoom:'+v.echelle+'%}'
    if (v.police!=='Origine') css+='body,body :is(h1,h2,h3,p,label,button,input,select,textarea,nav,header,section,main){font-family:'+polices[v.police]+'!important}'
    if (v.rayon) css+='body :is(button,input,select,textarea,article,.card,.panel){border-radius:'+v.rayon+'px!important}'
    if (v.theme!=='Origine') {
      css+=':root,body{--bg:'+fond+'!important;--surface:'+fond+'!important;--ink:'+texte+'!important;--text:'+texte+'!important;--accent:'+accent+'!important;color-scheme:'+(v.theme==='Ivoire'?'light':'dark')+'}'
      css+='body,body :is(main,header,nav,aside,article,.card,.panel,footer,section,dialog,input,textarea,select){background-color:'+fond+'!important;color:'+texte+'!important}'
      css+='body :is(h1,h2,h3,p,label,li){color:'+texte+'!important}body :is(a,button){color:'+accent+'!important;background-color:'+fond+'!important;border-color:'+accent+'!important}'
    }
    if(style.textContent!==css){style.textContent=css;if(v.theme==="Origine"&&origine)origine=paletteDuSite()}
    if(fenetre.open||origine)harmoniser(v)
  }
  const symboles = {
    couronne:'m2 6 5.5 4L12 3l4.5 7L22 6l-2.5 11h-15Z M5 21h14',
    acces:'M8 10V7a4 4 0 0 1 8-1M7 10h10q2 0 2 2v7q0 2-2 2H7q-2 0-2-2v-7q0-2 2-2Zm5 5v2',
    reponses:'M4 5h16M4 11h10M4 17h5m5 0 2.5 2.5L22 13',
    interface:'M4 7h3m5 0h8M4 17h8m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    quitter:'M10 4H5q-2 0-2 2v12q0 2 2 2h5m5-13 5 5-5 5m5-5H9',
    copie:'M10 8h10q2 0 2 2v10q0 2-2 2H10q-2 0-2-2V10q0-2 2-2Zm5-3V4q0-2-2-2H4Q2 2 2 4v9q0 2 2 2h1',
    fermer:'m6 6 12 12M6 18 18 6', retour:'M20 12H4m7-7-7 7 7 7', ok:'m4 12 5 5L20 6',
  }
  function bloc(tag,parent,texte,classe) {
    const el=document.createElement(tag)
    if (classe) el.className=classe
    if (texte!=null) el.textContent=texte
    parent.append(el)
    return el
  }
  function icone(parent,id) {
    const ns='http://www.w3.org/2000/svg'
    const svg=document.createElementNS(ns,'svg'), path=document.createElementNS(ns,'path')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    path.setAttribute('d',symboles[id])
    svg.append(path); parent.prepend(svg)
  }
  function bouton(parent,texte,action,classe='',image='') {
    const b=bloc('button',parent,texte,classe)
    b.type='button'
    if (image) icone(b,image)
    b.onclick=action
    return b
  }
  function signaler(texte) { if (message) message.textContent=texte }
  function liste() {
    const l=local ? pont.exemples?.() : null
    return l?.length?l:projet.exemples||[]
  }
  function selecteur(parent,titre,liste,index,action) {
    const label=bloc('label',parent,titre)
    const s=bloc('select',label)
    liste.forEach((nom,i)=>{const o=bloc('option',s,nom);o.value=String(i)})
    s.selectedIndex=index
    s.onchange=()=>action(s.selectedIndex)
    return s
  }
  function editer(parent) {
    const carte=bloc('div',parent,null,'apercu')
    const texte=bloc('div',carte)
    bloc('small',texte,'Aperçu en direct')
    bloc('strong',texte,projet.nom)
    const touches=bloc('div',carte,null,'touches')
    touches.setAttribute('aria-hidden','true')
    bloc('b',touches,'A');bloc('b',touches,'a')
    const nom=Object.keys(polices)
    selecteur(parent,'Police',nom,nom.indexOf(brouillon.police),i=>{brouillon.police=nom[i];maj()})
    const t=bloc('div',parent,null,'themes')
    t.setAttribute('role','group');t.setAttribute('aria-label','Thème')
    for(const [titre,nuances] of Object.entries(themes)) {
      const b=bouton(t,titre,()=>{brouillon.theme=titre;maj()})
      const pastille=bloc('i',b)
      pastille.style.background='linear-gradient(to right,'+nuances[0]+' 45%,'+nuances[1]+' 45% 73%,'+nuances[2]+' 73%)'
    }
    function curseur(cle,titre,min,max,pas,unite) {
      const label=bloc('label',parent,null,'reglage')
      bloc('span',label,titre)
      const n=bloc('output',label,brouillon[cle]+unite)
      const range=bloc('input',label)
      Object.assign(range,{type:'range',min,max,step:pas,value:brouillon[cle]})
      range.setAttribute('aria-label',titre)
      range.oninput=()=>{brouillon[cle]=Number(range.value);n.value=range.value+unite;maj()}
    }
    curseur('echelle','Taille de l’interface',85,135,5,' %')
    curseur('rayon','Arrondi des éléments',0,28,1,' px')
    function maj() {
      carte.style.borderRadius=brouillon.rayon?brouillon.rayon+'px':'var(--petit)'
      carte.querySelector('strong').style.fontSize=brouillon.echelle/5+'px'
      for(const b of t.children)b.setAttribute('aria-pressed',String(b.textContent===brouillon.theme))
      appliquer(brouillon)
    }
    maj()
    const actions=bloc('div',parent,null,'ligne actions')
    bouton(actions,'Par défaut',()=>{brouillon={...defaut};afficher('interface')})
    bouton(actions,'Annuler',()=>{brouillon={...garde};afficher('interface')})
    bouton(actions,'Enregistrer',()=>{
      try { localStorage.setItem(cle,JSON.stringify(brouillon));garde={...brouillon};signaler('Enregistré dans ce navigateur.') }
      catch { signaler('Stockage local indisponible.') }
    },'principal','ok')
  }
  function basculer(v) {
    if (!local && !demonstration) return
    if (local && pont.activer) pont.activer(v)
    essai=v
    if(local)fenetre.dispatchEvent(new CustomEvent('mode-god:test',{detail:v,bubbles:true,composed:true}))
  }
  function interrupteur(p) {
    if (!local && !demonstration) {bloc('p',p,'Les essais sont disponibles dans la version locale de développement.');return}
    const ligne=bloc('div',p,null,'ligne')
    const titre=pont.activer?'Accès libre en test':'Essai local'
    bloc('strong',ligne,titre)
    const b=bouton(ligne,'',()=>{basculer(!essai);afficher(page)},'interrupteur')
    b.setAttribute('role','switch');b.setAttribute('aria-checked',String(essai));b.setAttribute('aria-label',titre)
  }
  function acces(p) {
    interrupteur(p)
    if(!local && !demonstration)return
    if (pont.activer) bloc('p',p,'Quitter rétablit les accès de départ.')
    else bloc('p',p,'Testez les exemples du projet ici, sans enregistrer de progression.')
    for(const a of pont.actions?.()||[]) {
      bouton(p,a.nom,()=>{fermer();a.lancer()})
    }
    if(projet.outils && !pont.actions) bouton(p,'Outils du projet',outilsExistants)
    if (liste().length) bouton(p,'Voir les réponses',()=>afficher('reponses'),'principal','reponses')
  }
  const essais = new Map()
  function reponses(p) {
    if (compact()) {
      interrupteur(p)
      const ligne=bloc('div',p,null,'ligne raccourcis')
      bouton(ligne,'Accès',()=>afficher('acces'),'','acces')
      bouton(ligne,'Interface',()=>afficher('interface'),'','interface')
    }
    if(!local && !demonstration)return
    const jeux=liste()
    if(!jeux.length){bloc('p',p,'Aucun exercice sur cet écran.');return}
    choix=Math.min(choix,jeux.length-1)
    selecteur(p,pont.exemples?'Exercice':'Exemple de test',jeux.map(e=>e[0]),choix,i=>{choix=i;afficher('reponses')})
    const valeur=String(jeux[choix][1])
    const ligne=bloc('div',p,null,'ligne')
    bloc('strong',ligne,'Réponse attendue')
    bouton(ligne,'Copier',async()=>{
      try {await navigator.clipboard.writeText(valeur);signaler('Réponse copiée.')}
      catch {code.focus(); code.select();signaler('Sélection prête à copier.')}
    },'copier','copie')
    const code=bloc('textarea',p,null,'solution')
    code.setAttribute('aria-label','Réponse attendue')
    code.readOnly=true;code.value=valeur;code.rows=Math.min(6,Math.ceil(valeur.length/34))
    const actions=bloc('div',p,null,'ligne actions')
    if(essai) {
      const entree=bloc('textarea',p)
      entree.setAttribute('aria-label','Votre essai')
      entree.placeholder='Coller ou saisir la réponse'
      entree.rows=2
      entree.value=essais.get(valeur)||''
      entree.oninput=()=>essais.set(valeur,entree.value)
      p.insertBefore(entree,actions)
      bouton(actions,'Vérifier',()=>signaler(entree.value===valeur?'Réponse correcte en test.':'La réponse est différente.'))
      bouton(actions,'Utiliser la réponse',()=>{essais.set(valeur,valeur);entree.value=valeur;entree.focus();signaler('Réponse appliquée à cet essai local.')},'principal')
      if(jeux.length>1)bouton(p,'Exemple suivant',()=>{choix=(choix+1)%jeux.length;afficher('reponses')})
    } else bouton(actions,'Utiliser la réponse',()=>{basculer(true);essais.set(valeur,valeur);afficher('reponses');const champ=fenetre.querySelector('textarea:not([readonly])');if(champ){champ.focus();signaler('Réponse appliquée à cet essai local.')}},'principal')
    if(pont.ouvrir)bouton(p,'Ouvrir en test',()=>{const item=jeux[choix];basculer(true);fermer();pont.ouvrir(item)})
  }
  function afficher(id) {
    if(page==='interface'&&id!=='interface'){brouillon={...garde};appliquer(garde)}
    page=id
    fenetre.replaceChildren()
    const mobile=compact()
    fenetre.className=mobile?'volet':'atelier'
    const noms={acces:'Accès',reponses:'Réponses',interface:'Interface'}
    if (!mobile) {
      const cote=bloc('aside',fenetre)
      icone(bloc('h2',cote,'Mode God'),'couronne')
      const nav=bloc('nav',cote)
      for (const [k,v] of Object.entries(noms)){
        if(k==='reponses'&&!liste().length)continue
        const b=bouton(nav,v,()=>afficher(k),'',k)
        b.setAttribute('aria-pressed',String(k===page))
      }
      bouton(cote,'Quitter',quitter,'sortir','quitter')
    }
    if(mobile)bloc('div',fenetre,null,'poignee').setAttribute('aria-hidden','true')
    const espace=bloc('section',fenetre)
    const titre=bloc('header',espace,null,'ligne')
    const h=bloc('h2',titre,mobile&&id==='reponses'?'Mode God':noms[id])
    if (mobile)icone(h,'couronne')
    const x=bouton(titre,'',fermer,'fermer','fermer');x.setAttribute('aria-label','Fermer')
    const c=bloc('div',espace,null,'contenu')
    if (id==='interface')editer(c)
    else if (id==='acces')acces(c)
    else reponses(c)
    message=bloc('p',c)
    message.setAttribute('role','status')
    if(mobile){
      const pied=bloc('footer',espace,null,'ligne')
      if(id!=='reponses')bouton(pied,'Retour',()=>afficher('reponses'),'','retour')
      bouton(pied,'Quitter',quitter,'sortir','quitter')
    }
    harmoniser(brouillon)
    if(fenetre.open)x.focus({preventScroll:true})
  }
/** Jauge superposée, indépendante de la mise en page de la marque. */
function jaugeGod(cible, couleur, duree = 3000, parent = document.body) {
    const cadre = document.createElement('span');
    const barre = document.createElement('span');
    cadre.setAttribute('aria-hidden', 'true');
    cadre.dataset.godJauge = '';
    cadre.style.cssText = 'all:initial;position:fixed;display:block;height:4px;box-sizing:border-box;overflow:hidden;border-radius:4px;pointer-events:none;z-index:2147483647;box-shadow:0 0 0 1px rgb(255 255 255/.68),0 1px 5px rgb(0 0 0/.36);background:rgb(120 120 120/.25)';
    barre.style.cssText = 'all:initial;display:block;width:100%;height:100%;border-radius:4px;transform-origin:left;transform:scaleX(0)';
    barre.style.backgroundColor = couleur || getComputedStyle(cible).color;
    cadre.style.backgroundColor = 'color-mix(in srgb,' + barre.style.backgroundColor + ' 12%, rgb(128 128 128 / .18))';
    cadre.append(barre);
    parent.append(cadre);
    const depart = performance.now();
    let id = 0;
    function suivre() {
        if (!cible.isConnected) {
            cadre.remove();
            return;
        }
        const b = cible.getBoundingClientRect();
        const vue = window.visualViewport;
        const haut = (vue?.offsetTop ?? 0) + (vue?.height || window.innerHeight);
        cadre.style.left = b.left + 'px';
        cadre.style.top = Math.min(haut - 6, b.bottom + 3) + 'px';
        cadre.style.width = b.width + 'px';
        const fraction = Math.min(1, Math.max(0, (performance.now() - depart) / duree));
        barre.style.transform = 'scaleX(' + fraction + ')';
        if (fraction < 1 && window.requestAnimationFrame)
            id = window.requestAnimationFrame(suivre);
    }
    suivre();
    return () => { if (id)
        window.cancelAnimationFrame(id); cadre.remove(); };
}
/** Le panneau reste monté. Seuls son cadre modal et la capture clavier sont relâchés. */
function mobiliteGod(panneau, onglet, options) {
    let position;
    let cote;
    let niveau = .5;
    let geste;
    const limite = (x, debut, fin) => Math.max(debut, Math.min(fin, x));
    const point = (e) => ({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    const ecran = () => {
        const v = window.visualViewport;
        const x = v?.offsetLeft || 0, y = v?.offsetTop || 0;
        return { x, y, w: v?.width || window.innerWidth, h: v?.height || window.innerHeight };
    };
    function placer(x, y) {
        panneau.setAttribute('data-god-mobile', '');
        panneau.style.setProperty('--god-x', x + 'px');
        panneau.style.setProperty('--god-y', y + 'px');
    }
    function ajuster() {
        if (geste?.actif)
            return;
        const v = ecran();
        if (cote) {
            onglet.style.left = cote === 'gauche' ? 'calc(' + v.x + 'px + env(safe-area-inset-left, 0px))' : 'auto';
            onglet.style.right = cote === 'droite' ? 'calc(' + Math.max(0, window.innerWidth - v.x - v.w) + 'px + env(safe-area-inset-right, 0px))' : 'auto';
            onglet.style.top = limite(v.y + v.h * niveau - 34, v.y + 10, v.y + v.h - 78) + 'px';
            return;
        }
        if (!position || !panneau.getClientRects().length)
            return;
        const b = panneau.getBoundingClientRect();
        placer(limite(position.x, v.x, v.x + v.w - b.width), limite(position.y, v.y, v.y + v.h - b.height));
    }
    function annuler() {
        const ancien = geste;
        geste = undefined;
        if (ancien && panneau.hasPointerCapture?.(ancien.id))
            panneau.releasePointerCapture(ancien.id);
        if (ancien?.actif)
            ajuster();
    }
    function prendre(e) {
        if (geste || cote || e.button !== 0 || e.isPrimary === false || !(e.target instanceof Element))
            return;
        if (e.target.closest('button,a,input,select,textarea,label,[contenteditable=true],[role=button],[role=slider]'))
            return;
        if (!e.target.closest(options.poignees))
            return;
        const debut = point(e);
        geste = { id: e.pointerId, debut, rect: panneau.getBoundingClientRect(), points: [debut], actif: false };
        try {
            panneau.setPointerCapture(e.pointerId);
        }
        catch { /* Pointeur déjà relâché. */ }
        e.preventDefault();
    }
    function bouger(e) {
        const g = geste;
        if (!g || g.id !== e.pointerId)
            return;
        const p = point(e);
        const dx = p.x - g.debut.x, dy = p.y - g.debut.y;
        if (!g.actif && Math.hypot(dx, dy) < 6)
            return;
        if (!g.actif) {
            g.actif = true;
            position = { x: g.rect.left, y: g.rect.top };
        }
        g.points.push(p);
        while (g.points.length > 2 && p.t - g.points[1].t > 110)
            g.points.shift();
        const v = ecran(), x = g.rect.x + dx, y = limite(g.rect.y + dy, v.y, v.y + v.h - g.rect.height);
        placer(limite(x, v.x - g.rect.width * .55, v.x + v.w - g.rect.width * .45), y);
        return { p, x, y, v };
    }
    function relacher(e) {
        const g = geste;
        if (!g || g.id !== e.pointerId)
            return;
        const fin = bouger(e);
        geste = undefined;
        if (!fin)
            return;
        const { p, x, y, v } = fin, w = g.rect.width;
        const a = g.points.find(q => p.t - q.t <= 140) || p;
        const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy);
        const rapide = d >= 40 && d / Math.max(16, p.t - a.t) >= .85;
        const bord = Math.min(100, w * .23);
        if (rapide)
            cote = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'gauche' : 'droite') : (x + w / 2 < v.x + v.w / 2 ? 'gauche' : 'droite');
        else if (x < v.x - bord)
            cote = 'gauche';
        else if (x + w > v.x + v.w + bord)
            cote = 'droite';
        if (cote) {
            niveau = limite((y + g.rect.height / 2 - v.y) / v.h, 0, 1);
            onglet.dataset.bord = cote;
            onglet.hidden = false;
            ajuster();
            options.reduire(cote);
        }
        else {
            position = { x: limite(x, v.x, v.x + v.w - w), y };
            ajuster();
        }
    }
    const restaurer = () => { if (cote)
        options.restaurer(); };
    const reprendre = () => {
        cote = undefined;
        onglet.hidden = true;
        ajuster();
    };
    const reinitialiser = () => {
        annuler();
        cote = undefined;
        position = undefined;
        onglet.hidden = true;
        panneau.removeAttribute('data-god-mobile');
        panneau.style.removeProperty('--god-x');
        panneau.style.removeProperty('--god-y');
    };
    onglet.hidden = true;
    onglet.type = 'button';
    onglet.setAttribute('aria-label', options.nom || 'Restaurer le mode God');
    onglet.setAttribute('aria-haspopup', 'dialog');
    // Après un balayage, un navigateur tactile peut omettre le clic synthétique.
    // Une fin de contact stable suffit. Annuler le clic de compatibilité après restauration.
    let contact;
    let consomme = false;
    const toucher = (e) => {
        consomme = false;
        contact = cote && e.isPrimary && e.pointerType === 'touch' && e.button === 0
            ? { id: e.pointerId, x: e.clientX, y: e.clientY } : undefined;
    };
    const relacherOnglet = (e) => {
        if (!contact || contact.id !== e.pointerId)
            return;
        const bref = Math.hypot(e.clientX - contact.x, e.clientY - contact.y) <= 12;
        contact = undefined;
        if (bref && cote) {
            consomme = true;
            restaurer();
        }
    };
    const terminerOnglet = (e) => {
        if (consomme && e.cancelable)
            e.preventDefault();
        consomme = false;
    };
    const interrompreOnglet = () => { contact = undefined; consomme = false; };
    onglet.addEventListener('pointerdown', toucher);
    onglet.addEventListener('pointercancel', interrompreOnglet);
    onglet.addEventListener('pointerup', relacherOnglet);
    onglet.addEventListener('touchend', terminerOnglet, { passive: false });
    onglet.addEventListener('click', restaurer);
    panneau.addEventListener('pointerdown', prendre);
    panneau.addEventListener('pointermove', bouger);
    panneau.addEventListener('pointerup', relacher);
    panneau.addEventListener('pointercancel', annuler);
    panneau.addEventListener('lostpointercapture', annuler);
    window.addEventListener('blur', annuler);
    window.addEventListener('resize', ajuster);
    const vue = window.visualViewport;
    vue?.addEventListener('resize', ajuster);
    vue?.addEventListener('scroll', ajuster);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(ajuster);
    observer?.observe(panneau);
    return { reprendre, reinitialiser, ajuster, get reduit() { return !!cote; }, detruire() {
            reinitialiser();
            observer?.disconnect();
            onglet.removeEventListener('pointerdown', toucher);
            onglet.removeEventListener('pointercancel', interrompreOnglet);
            onglet.removeEventListener('pointerup', relacherOnglet);
            onglet.removeEventListener('touchend', terminerOnglet);
            onglet.removeEventListener('click', restaurer);
            panneau.removeEventListener('pointerdown', prendre);
            panneau.removeEventListener('pointermove', bouger);
            panneau.removeEventListener('pointerup', relacher);
            panneau.removeEventListener('pointercancel', annuler);
            panneau.removeEventListener('lostpointercapture', annuler);
            window.removeEventListener('blur', annuler);
            window.removeEventListener('resize', ajuster);
            vue?.removeEventListener('resize', ajuster);
            vue?.removeEventListener('scroll', ajuster);
        } };
}

  const languette=document.createElement('button')
  languette.className='languette'
  icone(languette,'couronne')
  ombre.append(languette)
  const mouvement=mobiliteGod(fenetre,languette,{
    poignees:'header,aside h2,.poignee',
    reduire(){
      veille.disconnect()
      cancelAnimationFrame(attenteTheme)
      fenetre.close()
      if(retour?.isConnected)retour.focus?.({preventScroll:true})
      window.dispatchEvent(new CustomEvent('mode-god:fermeture'))
    },
    restaurer:ouvrir
  })
  let retirerJauge
  function ouvrir() {
    if(fenetre.open)return
    retour=document.activeElement
    suivreTheme()
    harmoniser(brouillon,true)
    ouverture=Date.now()
    if(!autorisation) { autorisation=true;essai=local&&!!pont.actif?.();declencheur=essai }
    if(local) pont.pause?.()
    if(mouvement.reduit){
      if(fenetre.classList.contains('volet')!==compact())afficher(page)
      fenetre.showModal()
      mouvement.reprendre()
      fenetre.querySelector('.fermer').focus({preventScroll:true})
      window.dispatchEvent(new CustomEvent('mode-god:ouverture'))
      return
    }
    const index=local ? pont.courant?.() : null
    if(Number.isInteger(index)&&index>=0)choix=index
    afficher(compact()||index>=0&&index!=null?'reponses':'interface')
    fenetre.showModal()
    fenetre.querySelector('.fermer').focus({preventScroll:true})
    window.dispatchEvent(new CustomEvent('mode-god:ouverture'))
  }
  function fermer(){
    if(!fenetre.open&&!mouvement.reduit)return
    mouvement.reinitialiser()
    brouillon={...garde};appliquer(garde)
    veille.disconnect()
    cancelAnimationFrame(attenteTheme)
    fenetre.close()
    if(retour?.isConnected)retour.focus?.({preventScroll:true})
    window.dispatchEvent(new CustomEvent('mode-god:fermeture'))
  }
  function quitter(){
    if(essai!==declencheur || (local&&pont.actif&&pont.actif()!==declencheur))basculer(declencheur)
    if(local)pont.quitter?.()
    autorisation=false;choix=0;essais.clear();fermer()
  }
  let transmettre=false
  function outilsExistants(){
    fermer()
    transmettre=true
    try {window.dispatchEvent(new KeyboardEvent('keydown',{key:'G',code:'KeyG',ctrlKey:true,shiftKey:true,bubbles:true,cancelable:true}))}
    finally {transmettre=false}
  }
const seuil=3000
  const annuler=()=>{clearTimeout(minuterie);retirerJauge?.();retirerJauge=null;geste=null}
  function raccourci(e) {
    if(transmettre)return
    if(!fenetre.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Enter'||e.key===' ')&&e.target?.matches?.('[data-mode-god-name][role="button"]')){
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat){annuler();retenir=false;ouvrir()}
      return
    }
    if(e.ctrlKey&&e.shiftKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&(e.key?.toLowerCase()==='g'||(!e.key||e.key==='Unidentified')&&e.code==='KeyG')){
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat){annuler();retenir=false;fenetre.open?fermer():ouvrir()}
    }else if(fenetre.open) {
      e.stopImmediatePropagation()
      if(e.key==='Escape'){e.preventDefault();fermer()}
    }
  }
  fenetre.oncancel=e=>{e.preventDefault();fermer()}
  fenetre.onclick=e=>{
    if(!fenetre.open||e.target!==fenetre||Date.now()-ouverture<300)return
    const b=fenetre.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)fermer()
  }
  const declencher=()=>{
    if(!geste||document.hidden||!geste.cible.isConnected||fenetre.open)return annuler()
    annuler()
    retenir=true
    ouvrir()
  }
  function commencer(e) {
    annuler()
    retenir=false
    if(fenetre.open||e.isPrimary===false||e.button!==0)return
    const marqueVue=marque(e.target)
    if(!marqueVue)return
    const commande=marqueVue.closest('button,a,[role=button]')
    const cible=commande&&commande.matches(sel)?commande:marqueVue
    const t=paletteDuSite()
    retirerJauge=jaugeGod(cible,couleur(lisible(t.accent,t.fond,3)),seuil,ombre)
    geste={x:e.clientX,y:e.clientY,id:e.pointerId,instant:e.timeStamp,cible}
    minuterie=setTimeout(declencher,seuil)
  }
  function deplacer(e){
    if(geste&&e.pointerId===geste.id&&Math.hypot(e.clientX-geste.x,e.clientY-geste.y)>12){retenir=true;annuler()}
  }
  function terminer(e){
    deplacer(e)
    if(!geste||e.pointerId!==geste.id)return
    if(e.timeStamp-geste.instant>=seuil)declencher()
    else {retenir=e.timeStamp-geste.instant>500;annuler()}
  }
  addEventListener('keydown',raccourci,true)
  if('PointerEvent' in window){
    addEventListener('pointerdown',commencer,true)
    addEventListener('pointermove',deplacer,true)
    addEventListener('pointerup',terminer,true)
    addEventListener('pointercancel',annuler,true)
  }else{
    const relayer=(e,f)=>{
      if(e.touches.length>1)return annuler()
      const p=e.changedTouches[0]
      if(p)f({target:e.target,timeStamp:e.timeStamp,pointerId:p.identifier,button:0,clientX:p.clientX,clientY:p.clientY})
    }
    addEventListener('touchstart',e=>relayer(e,commencer),true)
    addEventListener('touchmove',e=>relayer(e,deplacer),true)
    addEventListener('touchend',e=>relayer(e,terminer),true)
    addEventListener('touchcancel',annuler,true)
    addEventListener('mousedown',commencer,true)
    addEventListener('mousemove',deplacer,true)
    addEventListener('mouseup',terminer,true)
  }
  for(const type of ['blur','pagehide'])addEventListener(type,annuler,true)
  document.addEventListener('visibilitychange',annuler)
  addEventListener('touchend',e=>{if(retenir&&e.cancelable)e.preventDefault()},{capture:true,passive:false})
  addEventListener('pagehide',()=>{if(autorisation&&essai!==declencheur&&pont.activer)basculer(declencheur)})
  addEventListener('click',e=>{
    if(e.button>0||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)return
    const cible=marque(e.target)
    if(retenir&&(e.detail!==0||cible)){
      retenir=false
      e.preventDefault();e.stopImmediatePropagation()
      return
    }
    if(!cible||fenetre.open)return
    e.preventDefault()
    e.stopImmediatePropagation()
    annuler()
    ouvrir()
  },true)
  for(const type of ['contextmenu','dragstart','selectstart'])addEventListener(type,e=>{if(geste||retenir&&marque(e.target))e.preventDefault()},true)

  function adapter(){
    const vue=window.visualViewport
    rafraichir()
    mouvement.ajuster()
    if(vue){fenetre.style.setProperty('--vh',vue.height+'px');fenetre.style.setProperty('--haut',vue.offsetTop+'px')}
    if(fenetre.open&&fenetre.classList.contains('volet')!==compact())afficher(page)
  }
  media.addEventListener('change',adapter);toucher.addEventListener('change',adapter)
  window.visualViewport?.addEventListener('resize',adapter)
  window.visualViewport?.addEventListener('scroll',adapter)
  const monter=()=>{document.head.append(style);document.body.append(hote);appliquer(garde);adapter();window.dispatchEvent(new Event('mode-god:pret'))}
  window.modeGodAtelier=Object.freeze({
    ouvrir,fermer,quitter,configurer(options){if(local)pont={...pont,...options}},
    get local(){return local},get ouvert(){return fenetre.open},get test(){return essai&&(local||demonstration)}
  })
  if(document.body)monter();else document.addEventListener('DOMContentLoaded',monter,{once:true})
})({"id": "en-ligne-ostara-legal", "nom": "Ostara", "exemples": [["Page d’assistance", "support.html"]]})
