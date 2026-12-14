const params = new URLSearchParams(location.search);
function setting(key, fallback) {
  try { return localStorage.getItem('mg.' + key) || fallback; } catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem('mg.' + key, value); } catch {}
}
const language = params.get('lang') || setting('lang','en');
const french = language === 'fr';
const tr = (en,fr) => french ? fr : en;
document.documentElement.lang = tr('en','fr');
if (params.has('lang')) remember('lang', document.documentElement.lang);
document.documentElement.dataset.theme = setting('theme','classic');

function translatePage() {
  if (!french) return;
  const phrases = {
    'Mohamed’s Homepage - Internet Browser':'Accueil de Mohamed - Navigateur Internet',
    'Mohamed’s Résumé - Internet Browser':'CV de Mohamed - Navigateur Internet',
    'Mohamed’s Homepage':'Accueil de Mohamed','Mohamed’s résumé':'CV de Mohamed',
    'Home':'Accueil','About':'À propos','Projects':'Projets','Résumé':'CV','E-mail':'Courriel',
    'Address':'Adresse','Start':'Démarrer','Help':'Aide','✓ Done':'✓ Terminé','Back to top ↑':'Haut de page ↑',
    '★ Welcome to my homepage! ★':'★ Bienvenue sur mon site ! ★',
    'Computer Science & Software Engineering':'Informatique et génie logiciel',
    'FST Tangier, Morocco':'FST de Tanger, Maroc','Résumé (EN)':'CV (EN)','E-mail me':'M’écrire',
    '★ NEWS ★':'★ ACTU ★','I’m currently interning at Omnixys!':'Je suis en stage chez Omnixys !',
    'See what I’m working on »':'Découvrir mon travail »','About me.txt':'À propos.txt',
    'Hello, world!':'Bonjour !',
    'I’m Mohamed, a computer science student in Tangier. I like building websites and figuring out how things work under the hood.':'Je m’appelle Mohamed et j’étudie l’informatique à Tanger. J’aime créer des sites web et comprendre ce qui se passe sous le capot.',
    'When I’m away from my keyboard, I’m usually hiking in Morocco or looking for a good wave.':'Loin du clavier, je pars en randonnée au Maroc ou à la recherche d’une bonne vague.',
    'My projects':'Mes projets','Sun-tracking solar panel':'Panneau solaire à suivi automatique',
    'I programmed an Arduino to adjust the panel’s angle so it follows the sun throughout the day.':'J’ai programmé une carte Arduino pour orienter le panneau en fonction de la position du soleil.',
    'Line-tracking car':'Voiture suiveuse de ligne',
    'I built an Arduino-powered car that detects a line on the ground and steers to stay on course.':'J’ai construit une voiture avec Arduino qui détecte une ligne au sol et corrige sa trajectoire pour la suivre.',
    'This homepage':'Ce site','My little corner of the web, built with HTML, CSS, JavaScript and a soft spot for old computers.':'Mon petit coin du web, créé avec HTML, CSS, JavaScript et un faible pour les vieux ordinateurs.',
    'More on GitHub »':'Voir mon GitHub »','More projects under construction':'Autres projets en chantier',
    'Experience':'Expérience','Intern at Omnixys':'Stagiaire chez Omnixys','NOW':'EN COURS',
    'I built the':'J’ai créé la','Oxtonia landing page':'page d’accueil d’Oxtonia',
    'with AI tools. Now I’m using AI to produce a promotional video for Oxtonia.':'avec des outils d’IA. Je réalise maintenant une vidéo promotionnelle pour Oxtonia avec ces outils.',
    'Currently learning':'En cours d’apprentissage','Prompt and context engineering':'Rédaction de prompts et gestion du contexte',
    'AI agents, automation and tool integration with MCP':'Agents IA, automatisation et intégration d’outils via MCP',
    'AI-assisted coding and video production':'Programmation et production vidéo assistées par IA',
    'Evaluating AI-generated code and media':'Évaluation du code et des médias générés par IA',
    'Data analysis and machine learning':'Analyse de données et apprentissage automatique',
    'Education':'Formation','FST Tangier, 2023 – present. Graph theory, relational databases and full-stack web development.':'FST de Tanger, depuis 2023. Théorie des graphes, bases de données relationnelles et développement web full-stack.',
    'Physics and chemistry baccalaureate, Al Maarifa High School, 2023.':'Baccalauréat en sciences physiques et chimiques, lycée Al Maarifa, 2023.',
    'Open my résumé »':'Voir mon CV »','Skills & languages':'Compétences et langues','Toolbox':'Boîte à outils',
    'Arduino, HTML, CSS, JavaScript, Python, C, SQL and Git':'Arduino, HTML, CSS, JavaScript, Python, C, SQL et Git',
    'Languages':'Langues','Arabic (native), French and English (professional)':'Arabe (langue maternelle), français et anglais (niveau professionnel)',
    'Contact & links':'Contact et liens','Drop me a line!':'Écrivez-moi !',
    'Want to talk about Arduino, web development or AI tools? Send me a note.':'Envie de parler d’Arduino, de développement web ou d’IA ? Envoyez-moi un message.',
    'HTML 4EVER':'VIVE LE HTML','★ SURF THE WEB':'★ SURFEZ SUR LE WEB','MADE IN MA':'FAIT AU MAROC',
    'Help & site info':'Aide et infos',
    'Use the toolbar to jump between sections. Résumé opens the PDF viewer. E-mail opens your mail app. This page works with a keyboard, mouse or touchscreen.':'La barre d’outils permet de changer de rubrique. CV ouvre le lecteur PDF et Courriel ouvre votre messagerie. Le site fonctionne au clavier, à la souris et sur écran tactile.',
    'Download French CV':'Télécharger le CV français','Download English résumé':'Télécharger le CV anglais',
    'View FR':'Voir FR','View EN':'Voir EN','Read the PDF':'Lire le PDF',
    'Computer sounds':'Sons système','Replay intro':'Revoir l’intro','Preview screensaver':'Aperçu de l’écran de veille',
    'Screensaver after 60 seconds':'Écran de veille après 60 secondes','Resume browsing':'Reprendre la navigation',
    'Checking creativity .... OK':'Créativité ............ OK','Loading projects ....... OK':'Projets chargés ....... OK',
    'Connecting to Tangier .. OK':'Connexion à Tanger .... OK','Starting desktop ....... OK':'Bureau prêt ........... OK',
    'Skip intro [Esc]':'Passer [Échap]','Visits on this browser':'Visites sur ce navigateur',
    'Music player':'Lecteur audio','Close player':'Fermer le lecteur','Music volume':'Volume',
    'Previous track':'Piste précédente','Next track':'Piste suivante','Screensaver':'Écran de veille',
    'Starting Mohamed OS 98':'Démarrage de Mohamed OS 98','Morocco time':'Heure au Maroc',
    'Mohamed Ghmouch’s résumé':'CV de Mohamed Ghmouch',
    'Pixel sunset over the ocean':'Coucher de soleil sur l’océan en pixel art',
    'A smiling pixel-art computer with a keyboard and mouse':'Ordinateur souriant en pixel art avec clavier et souris'
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const key = node.data.trim();
    if (Object.hasOwn(phrases,key)) node.data = node.data.replace(key,phrases[key]);
  }
  for (const el of document.querySelectorAll('[aria-label],[alt]')) {
    for (const attr of ['aria-label','alt']) {
      const value = el.getAttribute(attr);
      if (Object.hasOwn(phrases,value)) el.setAttribute(attr,phrases[value]);
    }
  }
  document.title = 'Mohamed Ghmouch — ' + (home ? 'Accueil' : 'CV');
  document.querySelector('meta[name=description]').content = 'Mohamed Ghmouch, étudiant en génie informatique à Tanger. Projets, CV et contact.';
}