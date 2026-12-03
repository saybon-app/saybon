/* SayBon A0 Professional personalisation data. Kept local so selection never leaves the lesson. */
(function(){
'use strict';
var countries=[
{name:'Ghana',from:'du Ghana',m:'ghanéen',f:'ghanéenne'},
{name:'Nigeria',from:'du Nigeria',m:'nigérian',f:'nigériane'},
{name:"Côte d’Ivoire",from:'de Côte d’Ivoire',m:'ivoirien',f:'ivoirienne'},
{name:'Togo',from:'du Togo',m:'togolais',f:'togolaise'},
{name:'Benin',from:'du Bénin',m:'béninois',f:'béninoise'},
{name:'Senegal',from:'du Sénégal',m:'sénégalais',f:'sénégalaise'},
{name:'Cameroon',from:'du Cameroun',m:'camerounais',f:'camerounaise'},
{name:'South Africa',from:'d’Afrique du Sud',m:'sud-africain',f:'sud-africaine'},
{name:'Kenya',from:'du Kenya',m:'kényan',f:'kényane'},
{name:'Uganda',from:'d’Ouganda',m:'ougandais',f:'ougandaise'},
{name:'Tanzania',from:'de Tanzanie',m:'tanzanien',f:'tanzanienne'},
{name:'Rwanda',from:'du Rwanda',m:'rwandais',f:'rwandaise'},
{name:'Ethiopia',from:'d’Éthiopie',m:'éthiopien',f:'éthiopienne'},
{name:'Liberia',from:'du Liberia',m:'libérien',f:'libérienne'},
{name:'Sierra Leone',from:'de Sierra Leone',m:'sierra-léonais',f:'sierra-léonaise'},
{name:'The Gambia',from:'de la Gambie',m:'gambien',f:'gambienne'},
{name:'Burkina Faso',from:'du Burkina Faso',m:'burkinabè',f:'burkinabè'},
{name:'Mali',from:'du Mali',m:'malien',f:'malienne'},
{name:'Niger',from:'du Niger',m:'nigérien',f:'nigérienne'},
{name:'Guinea',from:'de Guinée',m:'guinéen',f:'guinéenne'},
{name:'Democratic Republic of the Congo',from:'de la République démocratique du Congo',m:'congolais',f:'congolaise'},
{name:'Republic of the Congo',from:'du Congo',m:'congolais',f:'congolaise'},
{name:'Morocco',from:'du Maroc',m:'marocain',f:'marocaine'},
{name:'Algeria',from:'d’Algérie',m:'algérien',f:'algérienne'},
{name:'Tunisia',from:'de Tunisie',m:'tunisien',f:'tunisienne'},
{name:'Egypt',from:'d’Égypte',m:'égyptien',f:'égyptienne'},
{name:'France',from:'de France',m:'français',f:'française'},
{name:'Belgium',from:'de Belgique',m:'belge',f:'belge'},
{name:'Switzerland',from:'de Suisse',m:'suisse',f:'suisse'},
{name:'Canada',from:'du Canada',m:'canadien',f:'canadienne'},
{name:'United States',from:'des États-Unis',m:'américain',f:'américaine'},
{name:'United Kingdom',from:'du Royaume-Uni',m:'britannique',f:'britannique'},
{name:'Ireland',from:'d’Irlande',m:'irlandais',f:'irlandaise'},
{name:'Germany',from:'d’Allemagne',m:'allemand',f:'allemande'},
{name:'Spain',from:'d’Espagne',m:'espagnol',f:'espagnole'},
{name:'Italy',from:'d’Italie',m:'italien',f:'italienne'},
{name:'Portugal',from:'du Portugal',m:'portugais',f:'portugaise'},
{name:'Netherlands',from:'des Pays-Bas',m:'néerlandais',f:'néerlandaise'},
{name:'Poland',from:'de Pologne',m:'polonais',f:'polonaise'},
{name:'Ukraine',from:'d’Ukraine',m:'ukrainien',f:'ukrainienne'},
{name:'Russia',from:'de Russie',m:'russe',f:'russe'},
{name:'China',from:'de Chine',m:'chinois',f:'chinoise'},
{name:'Japan',from:'du Japon',m:'japonais',f:'japonaise'},
{name:'India',from:'d’Inde',m:'indien',f:'indienne'},
{name:'Pakistan',from:'du Pakistan',m:'pakistanais',f:'pakistanaise'},
{name:'Australia',from:'d’Australie',m:'australien',f:'australienne'},
{name:'Brazil',from:'du Brésil',m:'brésilien',f:'brésilienne'},
{name:'Mexico',from:'du Mexique',m:'mexicain',f:'mexicaine'},
{name:'Turkey',from:'de Turquie',m:'turc',f:'turque'},
{name:'Saudi Arabia',from:'d’Arabie saoudite',m:'saoudien',f:'saoudienne'},
{name:'United Arab Emirates',from:'des Émirats arabes unis',m:'émirien',f:'émirienne'},
{name:'Lebanon',from:'du Liban',m:'libanais',f:'libanaise'},
{name:'Qatar',from:'du Qatar',m:'qatari',f:'qatarie'},
{name:'Angola',from:'d’Angola',m:'angolais',f:'angolaise'},
{name:'Botswana',from:'du Botswana',m:'botswanais',f:'botswanaise'},
{name:'Burundi',from:'du Burundi',m:'burundais',f:'burundaise'},
{name:'Chad',from:'du Tchad',m:'tchadien',f:'tchadienne'},
{name:'Gabon',from:'du Gabon',m:'gabonais',f:'gabonaise'},
{name:'Madagascar',from:'de Madagascar',m:'malgache',f:'malgache'},
{name:'Malawi',from:'du Malawi',m:'malawite',f:'malawite'},
{name:'Mauritius',from:'de Maurice',m:'mauricien',f:'mauricienne'},
{name:'Mozambique',from:'du Mozambique',m:'mozambicain',f:'mozambicaine'},
{name:'Namibia',from:'de Namibie',m:'namibien',f:'namibienne'},
{name:'Seychelles',from:'des Seychelles',m:'seychellois',f:'seychelloise'},
{name:'Somalia',from:'de Somalie',m:'somalien',f:'somalienne'},
{name:'Sudan',from:'du Soudan',m:'soudanais',f:'soudanaise'},
{name:'South Sudan',from:'du Soudan du Sud',m:'sud-soudanais',f:'sud-soudanaise'},
{name:'Zambia',from:'de Zambie',m:'zambien',f:'zambienne'},
{name:'Zimbabwe',from:'du Zimbabwe',m:'zimbabwéen',f:'zimbabwéenne'},
{name:'Libya',from:'de Libye',m:'libyen',f:'libyenne'},
{name:'Argentina',from:'d’Argentine',m:'argentin',f:'argentine'},
{name:'Chile',from:'du Chili',m:'chilien',f:'chilienne'},
{name:'Colombia',from:'de Colombie',m:'colombien',f:'colombienne'},
{name:'Cuba',from:'de Cuba',m:'cubain',f:'cubaine'},
{name:'Jamaica',from:'de Jamaïque',m:'jamaïcain',f:'jamaïcaine'},
{name:'South Korea',from:'de Corée du Sud',m:'sud-coréen',f:'sud-coréenne'},
{name:'Indonesia',from:'d’Indonésie',m:'indonésien',f:'indonésienne'},
{name:'Malaysia',from:'de Malaisie',m:'malaisien',f:'malaisienne'},
{name:'New Zealand',from:'de Nouvelle-Zélande',m:'néo-zélandais',f:'néo-zélandaise'}
];
var jobs=[
{name:'Doctor',m:'médecin',f:'médecin'},
{name:'Nurse',m:'infirmier',f:'infirmière'},
{name:'Pharmacist',m:'pharmacien',f:'pharmacienne'},
{name:'Dentist',m:'dentiste',f:'dentiste'},
{name:'Midwife',m:'sage-femme',f:'sage-femme'},
{name:'Medical laboratory scientist',m:'technicien de laboratoire médical',f:'technicienne de laboratoire médical'},
{name:'Teacher',m:'enseignant',f:'enseignante'},
{name:'Lecturer / professor',m:'professeur',f:'professeure'},
{name:'Researcher',m:'chercheur',f:'chercheuse'},
{name:'Soldier / military personnel',m:'militaire',f:'militaire'},
{name:'Police officer',m:'policier',f:'policière'},
{name:'Security officer',m:'agent de sécurité',f:'agente de sécurité'},
{name:'Immigration officer',m:'agent d’immigration',f:'agente d’immigration'},
{name:'Customs officer',m:'agent des douanes',f:'agente des douanes'},
{name:'Banker',m:'banquier',f:'banquière'},
{name:'Bank teller',m:'employé de banque',f:'employée de banque'},
{name:'Accountant',m:'comptable',f:'comptable'},
{name:'Insurance agent',m:'agent d’assurance',f:'agente d’assurance'},
{name:'Lawyer',m:'avocat',f:'avocate'},
{name:'Judge',m:'juge',f:'juge'},
{name:'Magistrate',m:'magistrat',f:'magistrate'},
{name:'Court clerk',m:'greffier',f:'greffière'},
{name:'Legal adviser',m:'juriste',f:'juriste'},
{name:'Engineer',m:'ingénieur',f:'ingénieure'},
{name:'Civil engineer',m:'ingénieur civil',f:'ingénieure civile'},
{name:'Electrical engineer',m:'ingénieur électricien',f:'ingénieure électricienne'},
{name:'Mechanical engineer',m:'ingénieur mécanicien',f:'ingénieure mécanicienne'},
{name:'Electrician',m:'électricien',f:'électricienne'},
{name:'Software developer',m:'développeur informatique',f:'développeuse informatique'},
{name:'Project manager',m:'chef de projet',f:'cheffe de projet'},
{name:'Sales representative',m:'commercial',f:'commerciale'},
{name:'Business owner / entrepreneur',m:'entrepreneur',f:'entrepreneuse'},
{name:'Office administrator',m:'assistant administratif',f:'assistante administrative'},
{name:'Journalist',m:'journaliste',f:'journaliste'},
{name:'Diplomat',m:'diplomate',f:'diplomate'},
{name:'Civil servant',m:'fonctionnaire',f:'fonctionnaire'},
{name:'Hotel receptionist',m:'réceptionniste',f:'réceptionniste'},
{name:'Hotel manager',m:'directeur d’hôtel',f:'directrice d’hôtel'},
{name:'Chef / cook',m:'cuisinier',f:'cuisinière'},
{name:'Waiter / waitress',m:'serveur',f:'serveuse'},
{name:'Tour guide',m:'guide touristique',f:'guide touristique'},
{name:'Flight attendant',m:'personnel navigant commercial',f:'personnel navigant commercial'},
{name:'Driver',m:'chauffeur',f:'chauffeuse'},
{name:'Freight forwarder',m:'commissionnaire de transport',f:'commissionnaire de transport'},
{name:'Procurement officer',m:'responsable des achats',f:'responsable des achats'},
{name:'Logistics officer',m:'responsable logistique',f:'responsable logistique'},
{name:'Architect',m:'architecte',f:'architecte'},
{name:'Surveyor',m:'géomètre',f:'géomètre'},
{name:'Technician',m:'technicien',f:'technicienne'},
{name:'Translator',m:'traducteur',f:'traductrice'},
{name:'Interpreter',m:'interprète',f:'interprète'},
{name:'Human resources officer',m:'responsable des ressources humaines',f:'responsable des ressources humaines'},
{name:'Marketing officer',m:'chargé de marketing',f:'chargée de marketing'},
{name:'Customer service agent',m:'agent du service clientèle',f:'agente du service clientèle'},
{name:'Real estate agent',m:'agent immobilier',f:'agente immobilière'},
{name:'NGO / aid worker',m:'employé d’ONG',f:'employée d’ONG'},
{name:'Mining / oil and gas worker',m:'employé du secteur minier et pétrolier',f:'employée du secteur minier et pétrolier'},
{name:'Agribusiness professional',m:'professionnel de l’agro-industrie',f:'professionnelle de l’agro-industrie'},
{name:'Consultant',m:'consultant',f:'consultante'},
{name:'Freelancer / self-employed',m:'travailleur indépendant',f:'travailleuse indépendante'},
{name:'Pilot',m:'pilote',f:'pilote'},
{name:'Firefighter',m:'pompier',f:'pompière'},
{name:'Paramedic',m:'ambulancier',f:'ambulancière'},
{name:'Physiotherapist',m:'kinésithérapeute',f:'kinésithérapeute'},
{name:'Psychologist',m:'psychologue',f:'psychologue'},
{name:'Surgeon',m:'chirurgien',f:'chirurgienne'},
{name:'Veterinarian',m:'vétérinaire',f:'vétérinaire'},
{name:'Social worker',m:'assistant social',f:'assistante sociale'},
{name:'Plumber',m:'plombier',f:'plombière'},
{name:'Carpenter',m:'menuisier',f:'menuisière'},
{name:'Economist',m:'économiste',f:'économiste'},
{name:'Data analyst',m:'analyste de données',f:'analyste de données'},
{name:'IT support technician',m:'technicien support informatique',f:'technicienne support informatique'},
{name:'Cybersecurity specialist',m:'spécialiste en cybersécurité',f:'spécialiste en cybersécurité'},
{name:'Operations manager',m:'responsable des opérations',f:'responsable des opérations'},
{name:'Project coordinator',m:'coordinateur de projet',f:'coordinatrice de projet'},
{name:'Police inspector',m:'inspecteur de police',f:'inspectrice de police'},
{name:'Prison officer',m:'surveillant pénitentiaire',f:'surveillante pénitentiaire'},
{name:'Tax officer',m:'agent des impôts',f:'agente des impôts'},
{name:'Port officer',m:'agent portuaire',f:'agente portuaire'},
{name:'Public health officer',m:'agent de santé publique',f:'agente de santé publique'},
{name:'Hospital administrator',m:'administrateur hospitalier',f:'administratrice hospitalière'},
{name:'Veterinary nurse',m:'auxiliaire vétérinaire',f:'auxiliaire vétérinaire'},
{name:'Store manager',m:'responsable de magasin',f:'responsable de magasin'},
{name:'Business analyst',m:'analyste commercial',f:'analyste commerciale'}
];
function speak(text){
 text=String(text||'').trim();if(!text)return Promise.resolve('err');
 if(window.SBTTS&&window.SBTTS.speak)return window.SBTTS.speak(text,'f','steady','fr');
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return Promise.resolve('err');
 return new Promise(function(resolve){try{var u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.rate=.98;u.onend=function(){resolve('ok')};u.onerror=function(){resolve('err')};window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch(e){resolve('err')}});
}
/* Eryn (ElevenLabs) speaks every fixed phrase. The browser voice is used only for the one variable word the learner picks
   (country name, nationality, profession). Frame clips: p090 "Je viens", p091 "Je suis", p092 "J'habite à Accra." */
var FRAME={viens:'p090',suis:'p091',habite:'p092'},FRAME_TEXT={p090:'Je viens',p091:'Je suis',p092:"J'habite à Accra."};
function readProfile(){var p={};try{p=JSON.parse(localStorage.getItem('saybon_a0_personal_v1_'+(window.lsCurrentUid||'anon'))||'{}')||{};}catch(e){}return p;}
function pickCountry(p){return countries.find(function(x){return x.name===p.country;})||countries[0];}
function pickJob(p){return jobs.find(function(x){return x.name===p.job;})||jobs[0];}
function resolve(template){
 var profile=readProfile(),c=pickCountry(profile),j=pickJob(profile);
 var gender=profile.gender==='f'?'f':'m';
 var from='Je viens '+c.from+'.',nat='Je suis '+(gender==='f'?c.f:c.m)+'.',job='Je suis '+(gender==='f'?j.f:j.m)+'.';
 var map={city_sentence:"J'habite à Accra.",origin_sentence:from,nationality_sentence:nat,profession_sentence:job};
 return String(template||'').replace(/\{\{(city_sentence|origin_sentence|nationality_sentence|profession_sentence)\}\}/g,function(_,k){return map[k]||'';});
}
/* template -> list of parts. {f:'p0xx'} = Eryn frame clip, {t:'text'} = fixed phrase (Eryn clip looked up by text), {b:'word'} = browser voice */
function segments(template){
 var profile=readProfile(),c=pickCountry(profile),j=pickJob(profile),g=profile.gender==='f'?'f':'m',out=[];
 String(template||'').split(/(\{\{(?:city_sentence|origin_sentence|nationality_sentence|profession_sentence)\}\})/).forEach(function(s){
  var m=s.match(/^\{\{(\w+)\}\}$/);
  if(m){
   if(m[1]==='city_sentence')out.push({f:FRAME.habite});
   else if(m[1]==='origin_sentence'){out.push({f:FRAME.viens});out.push({b:c.from});}
   else if(m[1]==='nationality_sentence'){out.push({f:FRAME.suis});out.push({b:g==='f'?c.f:c.m});}
   else if(m[1]==='profession_sentence'){out.push({f:FRAME.suis});out.push({b:g==='f'?j.f:j.m});}
  }else{var t=s.trim();if(t)out.push({t:t});}
 });
 return out;
}
function selSegs(kind,item,gender){
 if(!item)return [];
 if(kind==='country')return [{f:FRAME.viens},{b:item.from},{f:FRAME.suis},{b:gender==='f'?item.f:item.m}];
 return [{f:FRAME.suis},{b:gender==='f'?item.f:item.m}];
}
var lines=null,linesP=null,tok=0,cur=null;
function loadLines(){
 if(linesP)return linesP;
 linesP=fetch('/assets/audio/professional/a0-teacher-voice-lines.json?v=eryn4',{cache:'no-store'}).then(function(r){return r.ok?r.json():{lines:[]};}).then(function(j){lines=(j&&j.lines)||[];}).catch(function(){lines=[];});
 return linesP;
}
function clipFor(lesson,text){
 for(var i=0;i<(lines||[]).length;i++){var l=lines[i];if(l.lesson===lesson&&/^p\d+$/.test(l.file)&&String(l.text).trim()===text)return l.file;}
 return null;
}
function clipUrl(lesson,file){return '/assets/audio/professional/'+lesson+'/steps/'+file+'.mp3?v=eryn4';}
function stop(){
 tok++;
 try{if(cur){cur.onended=cur.onerror=null;cur.pause();}}catch(e){}
 cur=null;
 try{if(window.SBTTS&&window.SBTTS.stop)window.SBTTS.stop();}catch(e){}
}
function playFile(url,rate,my){
 return new Promise(function(res){
  try{
   var a=new Audio();cur=a;a.preload='auto';a.src=url;
   a.defaultPlaybackRate=rate;a.playbackRate=rate;
   try{a.preservesPitch=true;a.webkitPreservesPitch=true;a.mozPreservesPitch=true;}catch(e){}
   a.onended=function(){res(true);};
   a.onerror=function(){res(false);};
   var p=a.play();if(p&&p.catch)p.catch(function(){res(false);});
  }catch(e){res(false);}
 });
}
function browserSay(text,rate){
 if(!text||!window.SBTTS||!window.SBTTS.ok)return Promise.resolve('err');
 window.SBTTS.base=Math.max(0.62,0.9*(rate||1));
 return window.SBTTS.speak(String(text).replace(/[.!?]+$/,''),'f','steady','fr');
}
function play(segs,opt){
 opt=opt||{};var my=++tok,rate=opt.rate||1,lesson=opt.lesson||window.__PRO_ID||'a0-l5';
 try{if(window.SBTTS&&window.SBTTS.stop)window.SBTTS.stop();}catch(e){}
 return loadLines().then(function(){
  return new Promise(function(done){
   var i=0,failed=false;
   function next(){
    if(my!==tok){done('ok');return;}
    if(i>=segs.length){done(failed?'err':'ok');return;}
    var s=segs[i++];
    if(s.b){browserSay(s.b,rate).then(function(r){if(r==='err')failed=true;next();});return;}
    var file=s.f||clipFor(lesson,s.t),fallbackText=s.t||FRAME_TEXT[s.f]||'';
    if(!file){browserSay(fallbackText,rate).then(function(r){if(r==='err')failed=true;next();});return;}
    playFile(clipUrl(lesson,file),rate,my).then(function(ok){
     if(my!==tok){done('ok');return;}
     if(ok){next();return;}
     browserSay(fallbackText,rate).then(function(r){if(r==='err')failed=true;next();});
    });
   }
   next();
  });
 });
}
window.SBPRO_PERSONAL={countries:countries,jobs:jobs,speak:speak,resolve:resolve,segments:segments,selSegs:selSegs,play:play,stop:stop};
})();



