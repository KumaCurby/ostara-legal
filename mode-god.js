/* Mode God — outils locaux de l'application. Aucun accès serveur n'est accordé par ce panneau. */
;(function installerModeGod(projet) {
  'use strict'
  if (typeof document === 'undefined' || window.modeGodAtelier) return
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) || location.protocol === 'file:' || projet.local === true
  const demonstration = Array.isArray(projet.exemples) && projet.exemples.length > 0
  const cle = 'mode-god.' + projet.id + '.interface.v1'
  const defaut = { theme:'Origine', police:'Origine', echelle:100, rayon:0 }
  const themes = {
    Origine:['#faf8f4','#7439e5','#241e34'], Nuit:['#1c1c26','#b59cfa','#faf7ff'],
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
  dessin.textContent = ":host{all:initial}\n*{box-sizing:border-box}\ndialog{--fond:light-dark(#fff,#201e29);--pale:light-dark(#f7f5fa,#302c3c);--texte:light-dark(#241f2b,#f5f2fb);--dim:light-dark(#665e70,#c4bdd1);--trait:light-dark(#e1ddea,#484253);--ac:light-dark(#7236dc,#b197ff);--inverse:light-dark(#fff,#20162e);--rail:#241e34;--lilas:#d1beff;color-scheme:light dark;color:var(--texte);background:var(--fond);font:500 14px/1.35 system-ui,sans-serif;position:fixed;inset:0;width:min(648px,96vw);max-width:100%;height:fit-content;max-height:min(94dvh,850px);padding:0;margin:auto;overflow:hidden;border:0;border-radius:23px;box-shadow:0 12px 64px #10092038;overscroll-behavior:contain}\ndialog::backdrop{background:#140e2566}\ndialog[open]{display:flex}\nbutton,input,textarea,select{font:inherit;color:inherit;min-width:0}\nbutton,h2,.ligne{display:flex;align-items:center;gap:8px}\nbutton{border:1px solid var(--trait);background:transparent;justify-content:center;cursor:pointer;padding:9px 12px;min-height:42px;border-radius:11px;font-weight:650;line-height:1.25}\nbutton:hover{border-color:var(--ac)}\n:focus-visible{outline:2px solid currentColor;outline-offset:2px}\nsvg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round;flex:none}\naside{display:flex;flex-direction:column;background:var(--rail);color:#ede8f8;flex:0 0 174px;padding:24px 12px 15px;overflow:auto;gap:26px}\nh2{font-size:22px;font-weight:750;margin:0;letter-spacing:-.04em}\nh2 svg{color:var(--ac);width:23px;height:23px}\naside h2{font-size:18px;padding:4px 8px;gap:11px}\naside h2 svg{color:var(--lilas)}\naside button,footer button{border:0;justify-content:flex-start;gap:10px;min-height:44px}\naside button:hover{background:#ffffff17}\naside button[aria-pressed=true]{background:var(--lilas);color:#25163e}\naside .sortir{margin-top:auto}\nnav{display:grid;gap:6px}\nsection{min-width:0;flex:1;display:flex;flex-direction:column;min-height:0}\n.atelier section{min-height:min(489px,94dvh)}\n.ligne{justify-content:space-between}\nheader{padding:18px 22px 10px;flex:none}\n.fermer{border-radius:50%;background:var(--pale);color:var(--dim);border:0;width:38px;min-height:38px}\n.contenu{display:grid;align-content:start;grid-template-columns:minmax(0,1fr);grid-auto-rows:max-content;gap:15px;overflow:auto;overscroll-behavior:contain;min-height:0;padding:8px 22px 22px;scrollbar-width:thin}\nlabel{display:grid;gap:6px;font-weight:650;font-size:13px;min-width:0}\nselect,textarea{width:100%;height:44px;font-size:14px;padding:10px 12px;border-radius:11px;border:1px solid var(--trait);background:var(--fond);font-weight:500}\ntextarea{height:auto;min-height:54px;max-height:184px;resize:vertical;font:14px/1.55 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}\n.solution{background:var(--pale);resize:none}\n.reglage{grid-template-columns:1fr auto}\noutput{color:var(--ac);font:600 13px ui-monospace,monospace}\ninput{width:100%;margin:0;accent-color:var(--ac);grid-column:1/-1}\n.apercu{display:flex;justify-content:space-between;align-items:center;min-height:94px;padding:14px 18px;gap:9px;border:1px solid var(--trait)}\n.apercu small{display:block;color:var(--ac);font:750 11px system-ui;letter-spacing:.08em;text-transform:uppercase}\n.apercu strong{display:block;letter-spacing:-.035em;overflow-wrap:anywhere;margin-top:5px}\n.touches{display:flex;flex:none;padding-right:4px}\n.touches b{display:grid;place-items:center;background:var(--ac);color:#fff;font:700 19px ui-monospace,monospace;border-radius:10px;width:42px;height:41px;box-shadow:0 4px 0 color-mix(in srgb,var(--ac) 75%,#000);transform:rotate(12deg)}\n.touches b:first-child{background:#241e34;transform:rotate(-13deg) translateY(-4px);box-shadow:0 4px 0 #120e1c}\n.themes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}\n.themes button{flex-direction:column-reverse;gap:6px;font-size:12px;padding:9px 0;color:var(--dim)}\n.themes button[aria-pressed=true]{color:var(--ac);border-color:var(--ac);background:color-mix(in srgb,var(--ac) 10%,var(--fond));font-weight:750}\ni{width:40px;height:13px;border-radius:4px;box-shadow:inset 0 0 0 1px #70609044}\n.actions{flex-wrap:wrap}\n.actions button,.raccourcis button{flex:auto}\n.principal{background:var(--ac);border-color:transparent;color:var(--inverse)}\n.copier{color:var(--ac)}\np{font-size:13px;line-height:1.45;margin:0;color:var(--dim)}\np:empty{display:none}\n.interrupteur{width:48px;min-height:44px;border:0;padding:0;isolation:isolate;position:relative}\n.interrupteur:before,.interrupteur:after{content:'';position:absolute;border-radius:24px}\n.interrupteur:before{inset:8px 0;background:var(--dim)}\n.interrupteur:after{top:11px;left:3px;width:22px;height:22px;background:var(--fond)}\n.interrupteur[aria-checked=true]:before{background:var(--ac)}\n.interrupteur[aria-checked=true]:after{left:23px;background:var(--inverse)}\n.volet[open]{width:min(100%,540px);top:calc(var(--haut,0px) + var(--vh,100dvh));bottom:auto;transform:translateY(-100%);margin:0 auto;border-radius:26px 26px 0 0;max-height:calc(var(--vh,100dvh) - 12px - env(safe-area-inset-top));padding:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);flex-direction:column}\n.volet:before{content:'';display:block;width:40px;height:4px;flex:none;border-radius:3px;margin:10px auto 0;background:color-mix(in srgb,var(--dim) 35%,var(--fond))}\n.volet section{flex:auto}\n.volet header{padding:7px 17px 5px}\n.volet .contenu{padding:6px 17px 13px;gap:12px}\n.volet button{min-height:44px}\n.volet .fermer{width:44px}\n.volet .solution{background:var(--rail);color:#e6d9ff}\n.volet select,.volet textarea{font-size:16px}\n.volet input{height:34px}\n.raccourcis button{background:var(--pale)}\n.raccourcis svg{color:var(--ac)}\nfooter{margin:0 16px;padding:4px 0 6px;flex:none;border-top:1px solid var(--trait);color:var(--dim)}\nfooter button{padding-inline:0}\nfooter .sortir{margin-left:auto}\n@media(max-width:405px){.actions button,.raccourcis button{padding-inline:8px;font-size:13px}.touches b{width:32px;height:34px}.themes button{font-size:11px}.volet .contenu{padding-inline:13px}}\n@media(max-width:350px){.themes{grid-template-columns:1fr 1fr}.actions button{flex:1 1 36%}.principal svg{display:none}}\n@media(prefers-reduced-motion:no-preference){.volet[open]{animation:monter .18s ease-out}@keyframes monter{from{transform:translateY(calc(-100% + 28px))}}}\n"
  const fenetre = document.createElement('dialog')
  fenetre.setAttribute('aria-label','Mode God · '+projet.nom)
  ombre.append(dessin,fenetre)
  const sel = '[data-mode-god-logo],[data-role="logo"],[data-role="marque"],.brand,.logo,.wordmark,.dg-brand,.nav-logo,.app-logo,.app-brand,.brand-name,.oox-marque,[class*="__brand"],[class*="-brand"],[class*="_brand_"],[class*="_logo_"],[aria-label*="accueil" i]'+(projet.logo?', '+projet.logo:'')
  const nomCourt = projet.nom.split(' · ')[0].toLowerCase()
  function marque(el) {
    if (!(el instanceof Element) || el===hote) return null
    const source = el.closest(sel)
    if (source && !source.closest('dialog,textarea,[contenteditable=true]')) return source
    const titre=el.closest('h1,header h2,header a,header strong,nav a,[role=banner],header button,header img,nav img')
    if (!titre) return null
    const nom=(titre.getAttribute('alt')||titre.getAttribute('aria-label')||titre.textContent||'').trim().toLowerCase()
    return titre.matches('h1') || nom.includes(nomCourt) || nomCourt.startsWith(nom.slice(0,8)) && nom.length>=3 ? titre : null
  }
  function appliquer(v) {
    const [fond,accent,texte]=themes[v.theme]
    let css=sel+',h1{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
    if (v.echelle!==100) css+='body > :not([data-mode-god-atelier],script,link,style){zoom:'+v.echelle+'%}'
    if (v.police!=='Origine') css+='body,body :is(h1,h2,h3,p,label,button,input,select,textarea,nav,header,section,main){font-family:'+polices[v.police]+'!important}'
    if (v.rayon) css+='body :is(button,input,select,textarea,article,.card,.panel){border-radius:'+v.rayon+'px!important}'
    if (v.theme!=='Origine') {
      css+=':root,body{--bg:'+fond+'!important;--surface:'+fond+'!important;--ink:'+texte+'!important;--text:'+texte+'!important;--accent:'+accent+'!important;color-scheme:'+(v.theme==='Ivoire'?'light':'dark')+'}'
      css+='body,body :is(main,header,nav,aside,article,.card,.panel,footer,section,dialog,input,textarea,select){background-color:'+fond+'!important;color:'+texte+'!important}'
      css+='body :is(h1,h2,h3,p,label,li){color:'+texte+'!important}body :is(a,button){color:'+accent+'!important;background-color:'+fond+'!important;border-color:'+accent+'!important}'
    }
    style.textContent=css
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
      const [bg,accent,ink]=themes[brouillon.theme]
      Object.assign(carte.style,{background:bg,color:ink,fontFamily:polices[brouillon.police],borderRadius:(brouillon.rayon||12)+'px'})
      carte.style.setProperty('--ac',accent)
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
    if(fenetre.open)x.focus({preventScroll:true})
  }
  function ouvrir() {
    if(fenetre.open)return
    retour=document.activeElement
    ouverture=Date.now()
    if(!autorisation) { autorisation=true;essai=local&&!!pont.actif?.();declencheur=essai }
    if(local) pont.pause?.()
    const index=local ? pont.courant?.() : null
    if(Number.isInteger(index)&&index>=0)choix=index
    afficher(compact()||index>=0&&index!=null?'reponses':'interface')
    fenetre.showModal()
    fenetre.querySelector('.fermer').focus({preventScroll:true})
    window.dispatchEvent(new CustomEvent('mode-god:ouverture'))
  }
  function fermer(){
    if(!fenetre.open)return
    brouillon={...garde};appliquer(garde)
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
  const annuler=()=>{clearTimeout(minuterie);geste=null}
  function raccourci(e) {
    if(transmettre)return
    if(e.ctrlKey&&e.shiftKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&e.key?.toLowerCase()==='g'){
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat){annuler();fenetre.open?fermer():ouvrir()}
    }else if(fenetre.open) {
      e.stopImmediatePropagation()
      if(e.key==='Escape'){e.preventDefault();fermer()}
    }
  }
  fenetre.oncancel=e=>{e.preventDefault();fermer()}
  fenetre.onclick=e=>{
    if(e.target!==fenetre||Date.now()-ouverture<300)return
    const b=fenetre.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)fermer()
  }
  addEventListener('keydown',raccourci,true)
  addEventListener('pointerdown',e=>{
    annuler();retenir=false
    if(fenetre.open||e.isPrimary===false||e.button!==0||!marque(e.target))return
    geste={x:e.clientX,y:e.clientY,id:e.pointerId}
    minuterie=setTimeout(()=>{if(geste&&!document.hidden){annuler();retenir=true;ouvrir()}},3000)
  },true)
  addEventListener('pointermove',e=>{
    if(geste&&e.pointerId===geste.id&&Math.hypot(e.clientX-geste.x,e.clientY-geste.y)>12)annuler()
  },true)
  for(const type of ['pointerup','pointercancel','blur','pagehide'])addEventListener(type,annuler,true)
  document.addEventListener('visibilitychange',annuler)
  addEventListener('touchend',e=>{if(retenir&&e.cancelable)e.preventDefault()},{capture:true,passive:false})
  addEventListener('pagehide',()=>{if(autorisation&&essai!==declencheur&&pont.activer)basculer(declencheur)})
  addEventListener('click',e=>{if(retenir&&e.detail!==0){retenir=false;e.preventDefault();e.stopImmediatePropagation()}},true)
  addEventListener('contextmenu',e=>{if(geste||retenir)e.preventDefault()},true)
  function adapter(){
    const vue=window.visualViewport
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
