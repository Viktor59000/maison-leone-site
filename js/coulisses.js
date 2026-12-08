// Maison Léone — les coulisses : la maquette des outils de l'équipe, tels que l'agence les recommande.
//   Quable (PIM / DAM) : les fiches et les médias, la complétude, le circuit de validation. Pas de prix ni de stock : ces données bougent, elles vivent ailleurs.
//   Shopify (CMS / OMS / POS) : les contenus du site, les prix, les commandes et leurs parcours, la caisse des boutiques, les canaux, les performances.
//   Odoo (ERP) : les stocks de l'entrepôt et des 50 boutiques, le réassort.
//   HubSpot (CRM) : les clientes, leur consentement, les segments, les campagnes.
// Chaque outil est redessiné aux couleurs de la maison (ce ne sont pas leurs vraies interfaces). Ce qui est publié ici s'applique au site.
import { PRODUITS, BOUTIQUES, BESOINS } from './data.js';
import { $, $$, euros, nomGamme, commandes, compte, quantite, backoffice, enLigne, meilleures } from './commun.js';
import { ECOSYSTEME, FLUX } from './ecosysteme.js';

const main = $('#bo-contenu'), tiroir = $('#tiroir'), panneau = $('#panneau');
const BO = backoffice.etat;
BO.statuts ||= {}; BO.brouillons ||= {}; BO.transferts ||= []; BO.historique ||= []; BO.seo ||= {}; BO.magasin ||= []; BO.ventesPos ||= []; BO.role ||= 'direction';
const ref = (p) => `ML-${String(PRODUITS.indexOf(p) + 1).padStart(3, '0')}`;
const CANAUX = [['site', 'Site'], ['caisses', '50 boutiques'], ['instagram', 'Instagram'], ['pinterest', 'Pinterest'], ['google', 'Google']];
const canaux = (p) => ({ caisses: true, instagram: true, pinterest: true, google: true, ...(p.canaux || {}), site: enLigne(p) });
const villes = [...BOUTIQUES].sort((a, b) => a.ville.localeCompare(b.ville, 'fr'));
const ville = (id) => BOUTIQUES.find((b) => b.id === id)?.ville || '';
const echap = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jour = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const heure = (d) => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const soin = (cle) => PRODUITS.find((x) => x.cle === cle);
function dire(texte, lien) {
  const z = $('#annonce'); z.innerHTML = `<span>${texte}</span>${lien ? `<a href="${lien[0]}">${lien[1]}</a>` : ''}`; z.classList.add('vu');
  clearTimeout(dire.t); dire.t = setTimeout(() => z.classList.remove('vu'), 7000);
}
function enregistrer() { backoffice.ecrire(BO); }
const noter = (texte) => { BO.historique.unshift({ texte, date: new Date().toISOString() }); BO.historique.length = Math.min(BO.historique.length, 40); };

// ---------------------------------------------------------------- les rôles : chacun ne voit que ses outils (permissions et circuit de validation)
const ROLES = {
  direction: ['Direction', 'voit tout', null],
  gamme: ['Responsable de gamme', 'décrit les soins dans Quable, envoie en validation', ['tableau', 'pim-fiches', 'pim-medias', 'pim-validation', 'flux', 'archi']],
  marketing: ['Marketing', 'valide les fiches, tient les contenus, les prix et la relation client', ['tableau', 'pim-fiches', 'pim-medias', 'pim-validation', 'cms-contenus', 'oms-prix', 'oms-canaux', 'analytics', 'crm-contacts', 'crm-campagnes', 'flux', 'archi']],
  boutique: ['Vendeuse en boutique', 'encaisse, commande pour une cliente, suit le stock', ['tableau', 'pos-caisse', 'oms-commandes', 'erp-stocks', 'flux', 'archi']],
  logistique: ['Logistique', 'prépare les commandes, tient les stocks, réassort', ['tableau', 'oms-commandes', 'erp-stocks', 'erp-reassort', 'flux', 'archi']],
};
const permis = (v) => !ROLES[BO.role][2] || ROLES[BO.role][2].includes(v);
const valideur = () => ['direction', 'marketing'].includes(BO.role);

// l'en-tête de chaque vue : l'outil, son rôle, d'où viennent les données et où elles vont
const OUTILS = {
  quable: ['Quable', 'PIM / DAM', 'reçoit les fiches des responsables de gamme, publie vers Shopify'],
  shopify: ['Shopify', 'CMS / OMS', 'reçoit les fiches de Quable et les stocks d\'Odoo, vend sur le site, en boutique et sur les réseaux'],
  pos: ['Shopify POS', 'caisse', 'la tablette de la boutique : même catalogue que le site, stock de tout le réseau'],
  analytics: ['Shopify Analytics · Google Analytics 4', 'performances', 'lit les ventes de Shopify et les visites du site'],
  odoo: ['Odoo', 'ERP', 'tient les stocks, les envoie à Shopify, reçoit les ventes'],
  hubspot: ['HubSpot', 'CRM', 'reçoit clientes et commandes de Shopify, envoie lettres et rappels'],
};
const tete = (o, titre, chapo) => `<p class="bo-app bo-app-${o === 'pos' || o === 'analytics' ? 'shopify' : o}"><b>${OUTILS[o][0]}</b><span>${OUTILS[o][1]}</span><em>${OUTILS[o][2]}</em></p><h1>${titre}</h1><p class="bo-chapo">${chapo}</p>`;

// ---------------------------------------------------------------- les commandes : exemples fictifs (les personas du projet), commandes du site, commandes passées en caisse
const EXEMPLES = [
  ['ML-2612-4821', 'Lucie B.', 'lucie.b@exemple.fr', 'livraison', null, [['rosee', '125 ml', 1], ['elixir-jardin', '30 ml', 1]], 'sensible', 'entrepot'],
  ['ML-2612-4817', 'Sarah K.', 'sarah.k@exemple.fr', 'reservation', 1, [['opulence', '50 ml', 1]], 'mature', 'rayon'],
  ['ML-2612-4809', 'Marie D.', '', 'magasin', 32, [['renaissance', '250 ml', 1]], null, 'entrepot'],
  ['ML-2612-4790', 'Inès B.', 'ines.b@exemple.fr', 'livraison', null, [['sh-nature', '500 ml', 2], ['baume', '250 ml', 1]], 'densite', 17],
  ['ML-2612-4776', 'Camille R.', 'camille.r@exemple.fr', 'retrait', 6, [['renaissance', '250 ml', 1], ['rosee', '125 ml', 1]], 'mature', 'entrepot'],
  ['ML-2612-4768', 'Hélène M.', 'helene.m@exemple.fr', 'livraison', null, [['lait', '500 ml', 1], ['huile', '125 ml', 1], ['brume', '125 ml', 1]], 'seche', 'entrepot'],
].map(([numero, client, mail, mode, boutique, lignes, besoin, depuis], i) => {
  const L = lignes.map(([cle, contenance, q]) => { const p = soin(cle); return { cle, contenance, q, nom: p.nom, prix: p.prix[Math.max(0, p.contenances.indexOf(contenance))] }; });
  return { numero, client, mail, mode, boutique, besoin, depuis, lignes: L, total: L.reduce((s, l) => s + l.prix * l.q, 0), date: new Date(Date.now() - (i + 1) * 5.3e6).toISOString(), exemple: true };
});
const toutes = () => [...BO.magasin, ...commandes.liste().map((c) => ({ ...c, mail: c.client?.mail, client: [c.client?.prenom, c.client?.nom?.[0] && c.client.nom[0] + '.'].filter(Boolean).join(' ') || 'Cliente du site' })), ...EXEMPLES]
  .sort((a, b) => b.date.localeCompare(a.date));
// les parcours omnicanaux : comment la cliente reçoit son soin
const PARCOURS = {
  livraison: ['Livraison', 'Commandé en ligne, livré chez la cliente. Préparé à l\'entrepôt, ou dans la boutique la plus proche quand c\'est plus rapide (ship from store).'],
  retrait: ['Click & Collect', 'Payé en ligne, retiré en boutique. Si le rayon est vide, l\'entrepôt envoie le soin à la boutique.'],
  reservation: ['E-réservation', 'Mis de côté en boutique pour l\'essayer, sans payer en ligne. La cliente décide sur place.'],
  magasin: ['Order in Store', 'Le soin manque en rayon : la vendeuse le commande depuis la caisse, livré chez la cliente ou à la boutique.'],
};
const STATUTS = { livraison: ['À préparer', 'Expédiée', 'Livrée'], retrait: ['À préparer', 'Prête', 'Retirée'], reservation: ['À mettre de côté', 'Mise de côté', 'Venue essayer'], magasin: ['À préparer', 'Expédiée', 'Remise à la cliente'] };
const statutDe = (c) => BO.statuts[c.numero] || STATUTS[c.mode][0];
const preparation = (c) => typeof c.depuis === 'number' ? [`Boutique de ${ville(c.depuis)}`, 'ship from store'] : c.depuis === 'rayon' || c.mode === 'reservation' ? ['Rayon de la boutique', ''] : ['Entrepôt', c.mode === 'retrait' ? 'vers la boutique' : ''];
const entrepot = (cle) => { let h = 7; for (const c of cle) h = (h * 31 + c.charCodeAt(0)) % 997; return 120 + (h % 280); };   // stock central fictif
const km = (a, b) => { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r; return Math.round(Math.hypot(x, y) * 6371); };

// les contacts du CRM : clientes des commandes, inscrites à la lettre, visiteuse qui a fait le diagnostic
function contacts() {
  const L = toutes().filter((c) => c.client).map((c) => ({ nom: c.client, mail: c.mail || '', source: c.mode === 'magasin' ? 'Caisse (Order in Store)' : c.exemple ? 'Commande (exemple)' : 'Commande en ligne', boutique: c.boutique, achats: 1, montant: c.total, besoin: c.besoin,
    lettre: c.exemple ? /[0168]$/.test(c.numero) : false, date: c.date }));
  for (const m of lire('leone-lettre', [])) L.unshift({ nom: m.mail.split('@')[0], mail: m.mail, source: 'Lettre (site)', boutique: compte.lire().boutique, achats: 0, montant: 0, lettre: true, date: m.date });
  const d = lire('leone-diagnostic', null);
  if (d) L.unshift({ nom: compte.lire().prenom || 'Visiteuse du site', mail: '', source: 'Diagnostic (site)', boutique: compte.lire().boutique, achats: 0, montant: 0, besoin: d.besoin, lettre: false, date: d.date });
  return L;
}

// ---------------------------------------------------------------- Quable : complétude, médias, circuit
const RESEAUX = { renaissance: 'renaissance', 'elixir-jardin': 'elixir-jardin', 'sh-nature': 'shampoing-nature', 'terre-rouge': 'terre-rouge' };
const TRADUITS = new Set(meilleures.slice(0, 8).map((p) => p.cle));       // fictif : les meilleures ventes sont déjà traduites en anglais
const CRITERES = (p) => [['Nom', !!p.nom], ['Fonction', !!p.fonction], ['Pour qui', !!p.pourQui], ['Le geste', !!p.geste], ['Ingrédients', !!p.inci], ['Précautions', !!p.precautions],
  ['Photo catalogue', true], ['Étiquette', true], ['Modèle 3D', true], ['Photo réseaux', !!RESEAUX[p.cle]], ['Anglais', TRADUITS.has(p.cle)]];
const completude = (p) => { const c = CRITERES(p); return Math.round(100 * c.filter((x) => x[1]).length / c.length); };
const ETAPES = [['Décrire', 'Responsable de gamme'], ['Illustrer', 'Studio'], ['Approuver', 'Marketing'], ['Diffuser', 'Shopify']];
const etape = (p) => { const b = BO.brouillons[p.cle]; return !b ? 4 : b.renvoye ? 0 : 2; };
const statut = (p) => { const b = BO.brouillons[p.cle]; return b?.renvoye ? ['renvoye', 'Renvoyée'] : b ? ['a-valider', 'À valider'] : BO.produits[p.cle] ? ['publie', 'Publiée, modifiée'] : ['publie', 'Publiée']; };
const FORMATS = 'Shopify 2048 px · Instagram 1080 × 1350 · Pinterest 1000 × 1500 · vignette 400 px';
const MEDIAS = (p) => [
  ['Photo catalogue', `assets/packs/${p.cle}.webp`, 'WebP · 600 × 750', 'site, Shopify, réseaux', 'Studio Maison Léone (rendu Blender)', 'Maison Léone, tous usages, sans limite', FORMATS],
  ['Étiquette', `assets/labels/${p.cle}.webp`, 'WebP · impression', 'vue 3D, Shopify', 'Studio Maison Léone', 'Maison Léone, tous usages', 'impression 300 dpi · texture 3D'],
  ['Vernis sélectif', `assets/labels/${p.cle}-vernis.webp`, 'WebP · niveaux de gris', 'vue 3D', 'Studio Maison Léone', 'usage interne (fabrication)', 'masque de vernis'],
  ['Fenêtre', `assets/fen/${p.cle}.svg`, 'SVG · vectoriel', 'site, cartes', 'Studio Maison Léone', 'Maison Léone, tous usages', 'SVG, toutes tailles'],
  ['Modèle 3D', null, 'GLB · Blender', 'site', 'Studio Maison Léone (Blender)', 'Maison Léone, web uniquement', 'GLB compressé pour le site'],
  ...(RESEAUX[p.cle] ? [['Photo réseaux', `assets/reseaux/${RESEAUX[p.cle]}.webp`, 'WebP · 600 × 600', 'Instagram, Pinterest', 'Studio Maison Léone (rendu Blender)', 'réseaux sociaux, jusqu\'au 31 décembre 2027', 'Instagram 1080 × 1080 · Pinterest 1000 × 1500']] : [])];
const jauge = (n) => `<span class="bo-jauge${n < 90 ? ' peu' : ''}" title="${n} % de la fiche remplie"><i style="width:${n}%"></i></span><small>${n} %</small>`;

// ---------------------------------------------------------------- Shopify : les pages du site (CMS)
const PAGES = [
  ['index.html', 'Accueil', 'Accueil', '/', 'Maison Léone — des soins aux plantes, et rien à cacher', 'Maison Léone, cosmétiques naturels fabriqués en France. Chaque flacon montre les plantes de sa formule.'],
  ['soins.html', 'Les soins', 'Collection', '/collections/soins', 'Les soins — Maison Léone', 'Les 48 soins Maison Léone, à filtrer par famille, besoin ou plante.'],
  ['diagnostic.html', 'Diagnostic', 'Page outil', '/pages/diagnostic', 'Diagnostic — Maison Léone', 'Quelques questions, et une routine de soins composée pour vous.'],
  ['coffrets.html', 'Coffrets', 'Collection', '/collections/coffrets', 'Coffrets — Maison Léone', 'Les coffrets Maison Léone, pour offrir ou pour commencer.'],
  ['herbier.html', 'L\'herbier', 'Page éditoriale', '/pages/herbier', 'L\'herbier — Maison Léone', 'L\'herbier Maison Léone : de la plante vers les soins qui la contiennent.'],
  ['boutiques.html', 'Les boutiques', 'Localisateur', '/pages/boutiques', 'Les boutiques — Maison Léone', 'Les 50 boutiques Maison Léone et le stock de chaque soin.'],
  ['panier.html', 'Panier', 'Panier', '/cart', 'Panier — Maison Léone', 'Votre panier Maison Léone : livraison, retrait en boutique ou réservation pour essayer.'],
];
const seoDe = (f) => { const p = PAGES.find((x) => x[0] === f); return { titre: BO.seo[f]?.titre || p[4], description: BO.seo[f]?.description || p[5] }; };
const mesure = (n, min, max) => n < min ? ['peu', 'court'] : n > max ? ['non', 'trop long'] : ['', 'bien'];

// ---------------------------------------------------------------- les vues
const VUES = {
  tableau() {
    const ruptures = []; PRODUITS.forEach((p) => BOUTIQUES.forEach((b) => { if (quantite(p.cle, b.id) === 0) ruptures.push([p, b]); }));
    const C = toutes(), aPreparer = C.filter((c) => statutDe(c) === STATUTS[c.mode][0]), av = Object.values(BO.brouillons).filter((b) => !b.renvoye).length;
    const cartes = [['pim-validation', 'q', 'Quable', av, `fiche${av > 1 ? 's' : ''} à valider`], ['oms-commandes', 's', 'Shopify', aPreparer.length, 'commandes à préparer'],
      ['erp-reassort', 'o', 'Odoo', ruptures.length, 'ruptures en boutique'], ['crm-contacts', 'h', 'HubSpot', contacts().length, 'contacts']].filter((c) => permis(c[0]));
    return `<h1>Bonjour</h1><p class="bo-chapo">Connectée en tant que <b>${ROLES[BO.role][0].toLowerCase()}</b> : ${ROLES[BO.role][1]}. Voici ce qui vous attend aujourd'hui.</p>
      <div class="bo-chiffres">${cartes.map(([v, c, o, n, t]) => `<a href="#${v}" class="${c}"><small>${o}</small><b>${n}</b><span>${t}</span></a>`).join('')}</div>
      <div class="bo-deux">
        <section class="bo-bloc"><h2>Dernières commandes</h2><p class="bo-note">Shopify : en ligne, en boutique, en réservation.</p>
          <ul class="bo-liste">${C.slice(0, 5).map((c) => `<li><span><b>${c.numero}</b>${echap(c.client)} · ${PARCOURS[c.mode][0]}</span><em>${euros(c.total)}</em></li>`).join('')}</ul></section>
        <section class="bo-bloc"><h2>Journal</h2><p class="bo-note">Ce qui a été fait dans les outils, et ce qui en est parti.</p>
          <ul class="bo-liste">${BO.historique.slice(0, 6).map((h) => `<li><span><b>${jour(h.date)} · ${heure(h.date)}</b>${echap(h.texte)}</span></li>`).join('') || '<li><span>Rien pour l\'instant. Modifiez une fiche dans Quable, encaissez en boutique ou créez un transfert dans Odoo.</span></li>'}</ul></section>
      </div>`;
  },

  // ---- Quable
  'pim-fiches'() {
    const moy = Math.round(PRODUITS.reduce((s, p) => s + completude(p), 0) / PRODUITS.length);
    return `<div class="bo-entete"><div>${tete('quable', 'Fiches produits', 'Une fiche par soin, saisie une fois : textes, ingrédients, précautions, médias, traductions. Les prix et les stocks n\'y sont pas : ils changent trop souvent, Shopify et Odoo les tiennent.')}</div>
        <label class="champ bo-cherche">Chercher<input type="search" id="cherche" placeholder="Nom, famille, référence…"></label></div>
      <div class="bo-chiffres"><div class="q"><small>Collecter</small><b>${PRODUITS.length}</b><span>fiches, reprises des fichiers Excel des gammes</span></div>
        <div class="q"><small>Enrichir</small><b>${moy} %</b><span>complétude moyenne</span></div>
        <div class="q"><small>Valider</small><b>${Object.keys(BO.brouillons).length}</b><span>dans le circuit de validation</span></div>
        <div class="q"><small>Diffuser</small><b>5</b><span>canaux : site, boutiques, Instagram, Pinterest, Google</span></div></div>
      <div class="bo-table"><table><caption class="cache">Les ${PRODUITS.length} fiches</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Famille</th><th scope="col">Complétude</th><th scope="col">Étape</th><th scope="col">Canaux</th><th scope="col">Statut</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody id="lignes"></tbody></table></div>`;
  },
  'pim-medias'() {
    return `<div class="bo-entete"><div>${tete('quable', 'Médias', 'La médiathèque (DAM) : chaque fichier d\'un soin au même endroit, avec son auteur, ses droits d\'usage et les formats générés pour chaque canal.')}</div>
        <label class="champ bo-cherche">Soin<select id="soin-m">${PRODUITS.map((p) => `<option value="${p.cle}">${echap(p.nom)}</option>`).join('')}</select></label></div>
      <ul class="bo-medias" id="medias"></ul>`;
  },
  'pim-validation'() {
    const L = Object.entries(BO.brouillons);
    return `${tete('quable', 'À valider', 'Le circuit d\'une fiche : la responsable de gamme décrit, le studio illustre, le marketing approuve, Shopify diffuse. Une fiche renvoyée repart chez son autrice avec un motif.')}
      ${valideur() ? '' : '<p class="bo-alerte">Votre rôle permet d\'envoyer en validation, pas de publier. Le marketing approuve.</p>'}
      <div class="bo-table"><table><caption class="cache">Fiches à valider</caption><thead><tr><th scope="col">Soin</th><th scope="col">Modifié par</th><th scope="col">Changements</th><th scope="col">Décision</th></tr></thead>
      <tbody>${L.map(([cle, b]) => { const p = soin(cle), ch = Object.keys(b.modif).filter((k) => JSON.stringify(b.modif[k]) !== JSON.stringify(k === 'canaux' ? canaux(p) : k === 'enLigne' ? enLigne(p) : p[k]));
        const nomCh = { nom: 'nom', fonction: 'fonction', pourQui: 'pour qui', geste: 'geste', enLigne: 'mise en ligne', canaux: 'canaux' };
        return `<tr><td><span class="bo-soin"><img src="assets/packs/${cle}.webp" alt="" width="40" height="50"><b>${echap(p.nom)}</b></span></td><td>${echap(b.auteur)}<small>${jour(b.date)} · ${heure(b.date)}</small></td>
          <td>${ch.map((k) => nomCh[k]).join(', ') || 'aucun'}</td>
          <td>${b.renvoye ? `<span class="bo-statut renvoye">Renvoyée</span><small>${echap(b.motif)}</small>` : valideur()
            ? `<span class="bo-decide"><button class="bouton" type="button" data-publier="${cle}">Valider et publier</button><input class="bo-motif" data-motif="${cle}" placeholder="Motif du renvoi" aria-label="Motif du renvoi pour ${echap(p.nom)}"><button class="bo-lien" type="button" data-rejeter="${cle}">Renvoyer</button></span>`
            : '<span class="bo-statut a-valider">Chez le marketing</span>'}</td></tr>`; }).join('')
        || '<tr><td colspan="4">Aucune fiche en attente. Ouvrez une fiche, modifiez un texte, puis « Envoyer en validation ».</td></tr>'}</tbody></table></div>`;
  },

  // ---- Shopify
  'cms-contenus'() {
    return `${tete('shopify', 'Contenus du site', 'Les pages du site, leur modèle, leur référencement et leurs langues. Le thème Maison Léone fournit les modèles ; l\'équipe écrit, vérifie l\'aperçu sur mobile, puis publie.')}
      <div class="bo-table"><table><caption class="cache">Les pages du site</caption>
        <thead><tr><th scope="col">Page</th><th scope="col">Modèle</th><th scope="col">Adresse</th><th scope="col">Référencement</th><th scope="col">Langues</th><th scope="col">Statut</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody>${PAGES.map(([f, nom, modele, url]) => { const s = seoDe(f), t = mesure(s.titre.length, 30, 60), d = mesure(s.description.length, 70, 160);
          return `<tr><td><b>${nom}</b></td><td>${modele}</td><td><code>${url}</code></td>
            <td><span class="etat ${t[0]}">Titre ${t[1]}</span> <span class="etat ${d[0]}">Description ${d[1]}</span></td>
            <td><span class="bo-canaux"><span>FR</span><span class="non" title="Anglais : à traduire">EN</span></span></td>
            <td><span class="bo-statut publie">${BO.seo[f] ? 'Publiée, modifiée' : 'Publiée'}</span></td>
            <td><button class="bo-lien" type="button" data-page="${f}">Modifier<span class="cache"> ${nom}</span></button></td></tr>`; }).join('')}</tbody></table></div>
      <p class="bo-note bo-apres">Les fiches des soins ne sont pas ici : leurs textes viennent de Quable, leurs prix de Shopify › Produits et prix.</p>`;
  },
  'oms-prix'() {
    return `${tete('shopify', 'Produits et prix', 'Le prix de chaque contenance se décide ici, pas dans Quable : il change avec les promotions et les coffrets. Enregistré, il s\'applique aussitôt au site, aux caisses et aux catalogues.')}
      ${valideur() ? '' : '<p class="bo-alerte">Lecture seule : les prix sont tenus par le marketing.</p>'}
      <div class="bo-table"><table><caption class="cache">Prix des soins</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Prix par contenance</th><th scope="col">Stock du réseau</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody>${PRODUITS.map((p) => `<tr><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><span><b>${echap(p.nom)}</b><small>fiche Quable ${ref(p)}</small></span></span></td>
          <td><span class="bo-prixl">${p.contenances.map((ct, i) => `<label>${ct}<input type="number" step="0.1" min="0" inputmode="decimal" value="${p.prix[i]}" data-prix-de="${p.cle}"${valideur() ? '' : ' disabled'}><span>€</span></label>`).join('')}</span></td>
          <td>${BOUTIQUES.reduce((s, b) => s + quantite(p.cle, b.id), 0) + entrepot(p.cle)}<small>Odoo, lecture seule</small></td>
          <td>${valideur() ? `<button class="bo-lien" type="button" data-prix="${p.cle}">Enregistrer<span class="cache"> le prix de ${echap(p.nom)}</span></button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
  },
  'oms-commandes'() {
    const C = toutes(), n = (m) => C.filter((c) => c.mode === m).length;
    return `${tete('shopify', 'Commandes', 'Toutes les commandes au même endroit, quel que soit le parcours : en ligne, en boutique, en réservation. Chacune part vers Odoo (stock, facture) et HubSpot (cliente). Celles passées sur ce site et en caisse apparaissent ici.')}
      <ul class="bo-parcours">${Object.entries(PARCOURS).map(([k, [t, d]]) => `<li><b>${t}</b><span>${n(k)}</span><p>${d}</p></li>`).join('')}</ul>
      <div class="bo-table"><table><caption class="cache">Commandes</caption>
        <thead><tr><th scope="col">Numéro</th><th scope="col">Cliente</th><th scope="col">Parcours</th><th scope="col">Préparée par</th><th scope="col">Soins</th><th scope="col">Total</th><th scope="col">Statut</th></tr></thead>
        <tbody>${C.map((c) => { const [pr, ps] = preparation(c); return `<tr><td><b>${c.numero}</b>${c.exemple ? '<small>exemple</small>' : c.mode === 'magasin' ? '<small>caisse</small>' : '<small>ce site</small>'}</td><td>${echap(c.client)}</td>
          <td>${PARCOURS[c.mode][0]}${c.boutique != null ? `<small>${ville(c.boutique)}${c.reception === 'domicile' ? ', livrée à domicile' : ''}</small>` : ''}</td>
          <td>${pr}${ps ? `<small>${ps}</small>` : ''}</td>
          <td>${c.lignes.map((l) => `${l.q} × ${echap(l.nom)}`).join('<br>')}</td><td>${euros(c.total)}</td>
          <td><select class="simple" data-commande="${c.numero}" aria-label="Statut de ${c.numero}">${STATUTS[c.mode].map((s) => `<option${statutDe(c) === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`; }).join('')}</tbody></table></div>`;
  },
  'pos-caisse'() {
    return `${tete('pos', 'Caisse en boutique', 'Ce que voit la vendeuse sur sa tablette. Une vente en caisse retire le soin du stock dans Odoo ; un soin absent du rayon se commande pour la cliente, livré chez elle ou à la boutique.')}
      <div class="bo-pos-choix"><label class="champ">Boutique<select id="pos-b">${villes.map((b) => `<option value="${b.id}"${b.id === (BO.posBoutique ?? 0) ? ' selected' : ''}>${b.ville}</option>`).join('')}</select></label>
        <label class="champ">Soin demandé<select id="pos-s">${PRODUITS.map((p) => `<option value="${p.cle}"${p.cle === (etat.posSoin || 'renaissance') ? ' selected' : ''}>${echap(p.nom)}</option>`).join('')}</select></label></div>
      <div class="bo-pos" id="pos"></div>`;
  },
  'oms-canaux'() {
    const n = (k) => PRODUITS.filter((p) => canaux(p)[k]).length;
    return `${tete('shopify', 'Canaux de vente', 'Où chaque soin est en vente. Le choix se fait sur la fiche, dans Quable ; Shopify diffuse.')}
      <div class="bo-chiffres">${CANAUX.map(([k, t]) => `<div class="s"><small>${t}</small><b>${n(k)} / ${PRODUITS.length}</b><span>soins en vente</span></div>`).join('')}</div>
      <section class="bo-bloc"><h2>Catalogue prêt à importer</h2><p>Les 48 soins et leurs ${PRODUITS.reduce((s, p) => s + p.contenances.length, 0)} contenances, aux formats attendus par les outils :</p>
        <ul class="bo-exports"><li><a class="bo-lien" href="exports/shopify-produits.csv" download>shopify-produits.csv</a><span>import des produits dans Shopify</span></li>
          <li><a class="bo-lien" href="exports/flux-catalogue.tsv" download>flux-catalogue.tsv</a><span>catalogue pour Meta (Instagram, Facebook), Pinterest et Google Merchant Center</span></li>
          <li><a class="bo-lien" href="llms.txt">llms.txt</a><span>le site résumé pour les assistants IA (ChatGPT, Perplexity, Gemini)</span></li></ul></section>`;
  },
  analytics() {
    const barres = (L) => { const max = Math.max(...L.map((x) => x[1])); return `<ul class="bo-barres">${L.map(([t, v, n]) => `<li title="${t} : ${v} %"><span>${t}</span><i style="--v:${Math.round(100 * v / max)}"></i><b>${v} %</b>${n ? `<small>${n}</small>` : ''}</li>`).join('')}</ul>`; };
    const ici = commandes.liste().length;
    return `${tete('analytics', 'Performances', 'Le mois de novembre. Chiffres fictifs : la maquette n\'a pas encore de vraies ventes. Ce tableau se lit chaque lundi, avec le marketing.')}
      <div class="bo-chiffres bo-cinq">
        <div class="s"><small>Ventes en ligne</small><b>18 640 €</b><span>342 commandes</span></div>
        <div class="s"><small>Panier moyen</small><b>54,50 €</b><span>1,9 soin par commande</span></div>
        <div class="s"><small>Taux de conversion</small><b>2,1 %</b><span>des visites finissent en commande</span></div>
        <div class="s"><small>Paniers oubliés</small><b>14 %</b><span>récupérés par le rappel HubSpot</span></div>
        <div class="s"><small>Du web à la boutique</small><b>67 %</b><span>des réservations finissent en achat</span></div></div>
      <div class="bo-deux">
        <section class="bo-bloc"><h2>Les commandes, par parcours</h2><p class="bo-note">Part des 342 commandes du mois.</p>
          ${barres([['Livraison', 58, 'dont 9 % préparées en boutique'], ['Click & Collect', 21], ['E-réservation', 13], ['Order in Store', 8]])}</section>
        <section class="bo-bloc"><h2>D'où viennent les visites</h2><p class="bo-note">Part des 16 300 visites du mois.</p>
          ${barres([['Recherche Google', 34], ['Instagram', 22], ['Accès direct', 18], ['Lettre HubSpot', 11], ['Pinterest', 9], ['Assistants IA', 6, 'ChatGPT, Perplexity : la part qui monte']])}</section>
      </div>
      <section class="bo-bloc"><h2>Les meilleures ventes</h2><p class="bo-note">En ligne et en caisse, en unités.</p>
        <ol class="bo-top">${meilleures.slice(0, 5).map((p, i) => `<li><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><span><b>${echap(p.nom)}</b><small>${nomGamme[p.gamme]}</small></span><em>${[412, 365, 298, 251, 207][i]}</em></li>`).join('')}</ol></section>
      <p class="bo-note bo-apres">${ici ? `Sur ce navigateur, ${ici} commande${ici > 1 ? 's' : ''} passée${ici > 1 ? 's' : ''} sur la maquette, visible${ici > 1 ? 's' : ''} dans Commandes.` : 'Passez une commande sur le site : elle apparaît dans Commandes.'}</p>`;
  },

  // ---- Odoo
  'erp-stocks'() {
    return `<div class="bo-entete"><div>${tete('odoo', 'Stocks des boutiques', 'Odoo est la référence du stock. Il le transmet à Shopify : c\'est lui que le site affiche sur les fiches, pour la réservation et pour la caisse.')}</div>
        <label class="champ bo-cherche">Boutique<select id="boutique">${villes.map((b) => `<option value="${b.id}">${b.ville}</option>`).join('')}</select></label></div>
      <div class="bo-table"><table><caption class="cache">Stock de la boutique choisie</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Entrepôt</th><th scope="col">En boutique</th><th scope="col">Sur le site</th></tr></thead><tbody id="stock-l"></tbody></table></div>
      <p class="bo-actions"><button class="bouton" type="button" id="stock-ok">Enregistrer les quantités</button></p>`;
  },
  'erp-reassort'() {
    const R = []; for (const p of meilleures.concat(PRODUITS.filter((x) => !x.rang))) { const b = villes.find((v) => quantite(p.cle, v.id) <= 1); if (b) R.push([p, b, quantite(p.cle, b.id)]); }      // une ligne par soin : sa boutique la plus démunie
    return `${tete('odoo', 'Réassort', 'Les soins presque épuisés en boutique, meilleures ventes en tête. Un transfert depuis l\'entrepôt remet le stock à jour, et le site le voit aussitôt.')}
      <div class="bo-table"><table><caption class="cache">Propositions de réassort</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Boutique</th><th scope="col">En rayon</th><th scope="col">Proposé</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody>${R.slice(0, 14).map(([p, b, q]) => `<tr><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><b>${echap(p.nom)}</b></span></td><td>${b.ville}</td><td>${q}</td><td>${p.rang ? 8 : 6}</td>
          <td><button class="bo-lien" type="button" data-transfert="${p.cle}|${b.id}|${p.rang ? 8 : 6}">Créer le transfert</button></td></tr>`).join('')}</tbody></table></div>
        <section class="bo-bloc"><h2>Transferts</h2><p class="bo-note">De l'entrepôt vers les boutiques.</p><ul class="bo-liste">${BO.transferts.slice(0, 8).map((t) => `<li><span><b>${echap(t.nom)} × ${t.q}</b>${t.ville} · ${jour(t.date)}</span></li>`).join('') || '<li><span>Aucun transfert aujourd\'hui.</span></li>'}</ul></section>`;
  },

  // ---- HubSpot
  'crm-contacts'() {
    const L = contacts();
    return `${tete('hubspot', 'Contacts', 'Une fiche par cliente : ses achats en ligne et en boutique, son besoin (diagnostic), son accord pour la lettre. Les inscriptions et diagnostics faits sur ce site apparaissent ici.')}
      <div class="bo-table"><table><caption class="cache">Contacts</caption>
        <thead><tr><th scope="col">Contact</th><th scope="col">Source</th><th scope="col">Boutique</th><th scope="col">Achats</th><th scope="col">Besoin</th><th scope="col">Consentement</th></tr></thead>
        <tbody>${L.map((c) => `<tr><td><b>${echap(c.nom)}</b><small>${echap(c.mail) || 'adresse non donnée'}</small></td><td>${c.source}<small>${jour(c.date)}</small></td><td>${c.boutique != null ? ville(c.boutique) : '—'}</td>
          <td>${c.achats ? `${c.achats} · ${euros(c.montant)}` : '—'}</td><td>${c.besoin ? BESOINS[c.besoin] : '—'}</td>
          <td><span class="etat ${c.lettre ? '' : 'non'}">${c.lettre ? 'Lettre acceptée' : 'Pas de lettre'}</span>${c.lettre ? `<small>case cochée, ${jour(c.date)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="bo-note bo-apres">Seules les clientes qui ont coché la case reçoivent la lettre ; la date et la source de leur accord sont gardées, et un lien de désinscription figure dans chaque envoi (RGPD). Les contacts d'exemple sont fictifs ; ceux du site restent dans ce navigateur.</p>`;
  },
  'crm-campagnes'() {
    const L = contacts(), seg = (b) => L.filter((c) => c.besoin === b).length;
    const AUTO = [['Bienvenue', 'Inscription à la lettre', 'Un e-mail : la maison, les plantes, le diagnostic', 'Active'], ['Panier oublié', 'Panier abandonné depuis 2 heures', 'Un rappel avec le soin et sa boutique la plus proche', 'Active'],
      ['De retour en boutique', 'Réassort d\'un soin attendu (Odoo)', 'Un e-mail à celles qui l\'ont demandé', 'Active'], ['Le moment de racheter', '30 jours après un achat de 30 ml', 'Un rappel, et le format plus grand', 'Brouillon'],
      ['Lettre de décembre', 'Envoi le 15 décembre', 'Un soin, une plante, un geste ; les coffrets', 'Brouillon']];
    return `${tete('hubspot', 'Segments et campagnes', 'Des messages utiles, déclenchés par ce qui se passe dans Shopify et Odoo. Uniquement aux contacts qui ont accepté de recevoir la lettre.')}
      <div class="bo-chiffres">${['sensible', 'seche', 'mature', 'densite'].map((b) => `<div class="h"><small>Segment</small><b>${seg(b)}</b><span>${BESOINS[b]}</span></div>`).join('')}</div>
      <div class="bo-table"><table><caption class="cache">Automatisations et campagnes</caption><thead><tr><th scope="col">Nom</th><th scope="col">Déclencheur</th><th scope="col">Message</th><th scope="col">Statut</th></tr></thead>
        <tbody>${AUTO.map(([n, d, m, s]) => `<tr><td><b>${n}</b></td><td>${d}</td><td>${m}</td><td><span class="etat ${s === 'Active' ? '' : 'peu'}">${s}</span></td></tr>`).join('')}</tbody></table></div>`;
  },

  // ---- ensemble
  flux() {
    return `<h1>Écosystème et flux</h1><p class="bo-chapo">D'où viennent les données, où elles vont. Une fiche saisie une fois dans Quable, un stock tenu dans Odoo, des ventes dans Shopify, des clientes dans HubSpot.</p>
      <figure class="bo-eco">${ECOSYSTEME}<figcaption>Tarifs publics relevés en décembre 2026, à revérifier avant signature. Quable est sur devis. La caisse Shopify POS Pro coûte 79 € par mois et par boutique, soit environ 3 950 € par mois pour 50 boutiques ; POS Lite, inclus, suffit pour vendre et partager le stock.</figcaption></figure>
      <dl class="bo-flux">${FLUX.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
  },
  archi() {
    const SOURCES = [['La fiche d\'un soin', 'textes, ingrédients, précautions, traductions', 'Quable', 'Responsables de gamme, validée par le marketing', 'Shopify, puis site, caisses, réseaux'],
      ['Les médias', 'photos, étiquettes, modèles 3D', 'Quable (DAM)', 'Studio', 'Shopify, réseaux, impression'],
      ['Les prix', 'par contenance, promotions', 'Shopify', 'Marketing', 'site, caisses, catalogues des réseaux'],
      ['Le stock', 'entrepôt et 50 boutiques', 'Odoo', 'Logistique et boutiques', 'Shopify : site, réservation, caisse'],
      ['Les commandes', 'en ligne, en caisse, réservations', 'Shopify', 'Boutiques et logistique', 'Odoo (stock, facture), HubSpot'],
      ['La cliente', 'achats, besoin, consentement', 'HubSpot', 'Marketing', 'lettre, segments, rappels']];
    const CMS = [['Rédaction et publication', 'cms-contenus', 'Contenus du site'], ['Modèles de pages', 'cms-contenus', 'le thème : 7 modèles'], ['Responsive', 'cms-contenus', 'aperçu mobile, tablette, ordinateur'],
      ['Référencement naturel', 'cms-contenus', 'titre, description, adresse'], ['Rôles et validation', 'pim-validation', 'le menu « Connectée en tant que »'], ['Sécurité', 'archi', 'HTTPS et paiement certifiés, gérés par Shopify'],
      ['Interopérabilité (API)', 'flux', 'les connecteurs Quable, Odoo, HubSpot'], ['Multilingue', 'cms-contenus', 'français, puis anglais'], ['Indicateurs', 'analytics', 'Performances'], ['Recherche', 'pim-fiches', 'la recherche du site et des fiches']];
    return `<h1>Architecture et rôles</h1><p class="bo-chapo">Un outil par métier, reliés par leurs connecteurs. Chaque donnée a une seule source : on la modifie là, et tous les canaux suivent.</p>
      <section class="bo-bloc"><h2>Une source par donnée</h2><p class="bo-note">Le PIM garde ce qui est stable ; ce qui bouge chaque jour, prix et stock, vit dans l'outil qui le fait bouger.</p>
        <div class="bo-table bo-plat"><table><caption class="cache">Source de chaque donnée</caption><thead><tr><th scope="col">Donnée</th><th scope="col">Source</th><th scope="col">Tenue par</th><th scope="col">Part vers</th></tr></thead>
          <tbody>${SOURCES.map(([d, s, o, q, v]) => `<tr><td><b>${d}</b><small>${s}</small></td><td>${o}</td><td>${q}</td><td>${v}</td></tr>`).join('')}</tbody></table></div></section>
      <div class="bo-deux">
        <section class="bo-bloc"><h2>Composable, pas monolithique</h2><ul class="bo-points">
          <li><b>Un outil par métier.</b> Catalogue, vente, stock, relation client : chacun le meilleur dans son domaine, reliés par API.</li>
          <li><b>Remplaçable pièce par pièce.</b> Si Quable devient trop cher, Akeneo ou Plytix prennent sa place sans toucher au site ni aux caisses.</li>
          <li><b>Headless plus tard, si besoin.</b> Shopify peut servir ses données à un site sur mesure (API Storefront), le jour où la 3D le demandera.</li></ul></section>
        <section class="bo-bloc"><h2>Sécurité et conformité</h2><ul class="bo-points">
          <li><b>Paiement et hébergement</b> : Shopify, certifié PCI DSS, en HTTPS.</li>
          <li><b>Droits par rôle</b> : chacun ne voit que ses outils ; seul le marketing publie.</li>
          <li><b>Consentement</b> : HubSpot garde la date et la source de chaque accord ; désinscription en un clic.</li>
          <li><b>Historique</b> : chaque publication et chaque transfert est journalisé.</li></ul></section>
      </div>
      <section class="bo-bloc"><h2>Qui fait quoi</h2><p class="bo-note">Changez de rôle en haut de l'écran : le menu ne garde que ses outils.</p>
        <ul class="bo-roles">${Object.entries(ROLES).map(([k, [n, d]]) => `<li${k === BO.role ? ' aria-current="true"' : ''}><b>${n}</b><span>${d}</span></li>`).join('')}</ul></section>
      <section class="bo-bloc"><h2>Le CMS : dix fonctions, où les voir</h2>
        <ul class="bo-dix">${CMS.map(([f, v, o]) => `<li><b>${f}</b><a href="#${v}">${o}</a></li>`).join('')}</ul></section>`;
  },
};
const ALIAS = { produits: 'pim-fiches', commandes: 'oms-commandes', stocks: 'erp-stocks', canaux: 'flux', caisse: 'pos-caisse', contenus: 'cms-contenus', prix: 'oms-prix' };

// ---------------------------------------------------------------- Quable : la liste, la fiche, la validation
function lignesProduits(filtre = '') {
  const t = filtre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  $('#lignes').innerHTML = PRODUITS.filter((p) => !t || `${p.nom} ${nomGamme[p.gamme]} ${ref(p)}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(t)).map((p) => {
    const c = canaux(p), [cl, st] = statut(p), e = etape(p) > 3 ? ['Diffusée', 'site, caisses, réseaux'] : ETAPES[etape(p)];
    return `<tr${enLigne(p) ? '' : ' class="eteint"'}><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><span><b>${echap(p.nom)}</b><small>${ref(p)} · ${p.contenances.join(', ')}</small></span></span></td>
      <td>${nomGamme[p.gamme]}</td><td><span class="bo-compl">${jauge(completude(p))}</span></td><td>${e[0]}<small>${e[1]}</small></td>
      <td><span class="bo-canaux">${CANAUX.map(([k, n]) => `<span class="${c[k] ? 'oui' : 'non'}" title="${n}${c[k] ? '' : ' : désactivé'}">${n}</span>`).join('')}</span></td>
      <td><span class="bo-statut ${cl}">${st}</span></td><td><button class="bo-lien" type="button" data-modifier="${p.cle}">Ouvrir<span class="cache"> ${echap(p.nom)}</span></button></td></tr>`;
  }).join('');
}
const fermerBouton = '<button class="fermer" type="button" data-fermer aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
function ouvrir(cle) {
  const p = soin(cle), br = BO.brouillons[cle], b = br?.modif || {}, v = (k) => b[k] ?? p[k], c = { ...canaux(p), ...(b.canaux || {}) }, et = etape(p);
  const hist = BO.historique.filter((h) => h.texte.includes(p.nom)).slice(0, 5);
  panneau.innerHTML = `<header><h2 id="ed-titre">${echap(p.nom)}</h2>${fermerBouton}</header>
    <p class="bo-app bo-app-quable"><b>Quable</b><span>fiche ${ref(p)}</span><em>${br?.renvoye ? `renvoyée : ${echap(br.motif)}` : br ? 'en attente d\'approbation' : 'publiée'}</em></p>
    <ol class="bo-etapes">${ETAPES.map(([t, q], i) => `<li class="${i < et ? 'fait' : i === et ? 'ici' : ''}"${i === et ? ' aria-current="step"' : ''}><b>${t}</b><small>${q}</small></li>`).join('')}</ol>
    <form id="fiche" class="bo-fiche">
      <div class="bo-fiche-haut"><img class="bo-photo" src="assets/packs/${p.cle}.webp" alt="" width="600" height="750">
        <div><p class="bo-compl">${jauge(completude(p))}</p><ul class="bo-criteres">${CRITERES(p).map(([t, ok]) => `<li class="${ok ? '' : 'non'}">${t}</li>`).join('')}</ul></div></div>
      <label class="champ">Nom<input name="nom" value="${echap(v('nom'))}" required></label>
      <label class="champ">Fonction<input name="fonction" value="${echap(v('fonction'))}"></label>
      <label class="champ">Pour qui<textarea name="pourQui" rows="2">${echap(v('pourQui'))}</textarea></label>
      <label class="champ">Le geste<textarea name="geste" rows="3">${echap(v('geste'))}</textarea></label>
      <fieldset class="bo-cases"><legend>En vente sur</legend>${CANAUX.map(([k, n]) => `<label><input type="checkbox" name="canal-${k}"${c[k] ? ' checked' : ''}> ${n === 'Site' ? 'Le site' : n}</label>`).join('')}</fieldset>
      <p class="bo-langues"><b>Langues</b><span class="etat">Français : publié</span><span class="etat ${TRADUITS.has(p.cle) ? '' : 'peu'}">Anglais : ${TRADUITS.has(p.cle) ? 'traduit' : 'à traduire'}</span></p>
      <details class="bo-inci"><summary>Ingrédients et précautions (étiquette)</summary><p>${echap(p.inci)}</p>${p.precautions ? `<p><b>Précautions :</b> ${echap(p.precautions)}</p>` : ''}<p class="bo-note">Ils viennent de la formule : on les modifie avec le laboratoire, pas ici.</p></details>
      <p class="bo-note">Prix et stock ne sont pas dans la fiche : <a class="bo-lien" href="#oms-prix">prix dans Shopify</a>, <a class="bo-lien" href="#erp-stocks">stock dans Odoo</a>.</p>
      <div class="bo-actions"><button class="bouton${valideur() ? ' second' : ''}" type="submit" name="action" value="valider">Envoyer en validation</button>${valideur() ? '<button class="bouton" type="submit" name="action" value="publier">Valider et publier</button>' : ''}
        <a class="bo-lien" href="soin.html?c=${p.cle}" target="_blank" rel="noopener">Voir la fiche sur le site</a>
        ${BO.produits[p.cle] ? `<button class="bo-lien" type="button" id="origine">Revenir à la fiche d'origine</button>` : ''}</div>
      ${hist.length ? `<section class="bo-hist"><h3>Historique</h3><ul>${hist.map((h) => `<li><b>${jour(h.date)} · ${heure(h.date)}</b> ${echap(h.texte)}</li>`).join('')}</ul></section>` : ''}
    </form>`;
  montrer($('input[name="nom"]', panneau));
  $('#fiche').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target), cn = Object.fromEntries(CANAUX.map(([k]) => [k, f.has('canal-' + k)]));
    const modif = { nom: f.get('nom').trim() || p.nom, fonction: f.get('fonction').trim(), pourQui: f.get('pourQui').trim(), geste: f.get('geste').trim(), enLigne: cn.site, canaux: cn };
    if (e.submitter?.value === 'publier') publier(p, modif);
    else { BO.brouillons[p.cle] = { modif, auteur: 'Responsable ' + nomGamme[p.gamme], date: new Date().toISOString() }; noter(`Quable : ${p.nom} envoyé en validation`); enregistrer();
           dire(`${p.nom} attend l'approbation du marketing : le site ne change pas encore.`, ['#pim-validation', 'Voir les fiches à valider']); }
    fermer(); afficher();
  });
  $('#origine')?.addEventListener('click', () => { delete BO.produits[p.cle]; delete BO.brouillons[p.cle]; enregistrer(); location.reload(); });
}
function publier(p, modif) {
  BO.produits[p.cle] = { ...BO.produits[p.cle], ...modif }; delete BO.brouillons[p.cle]; Object.assign(p, modif);
  noter(`Quable → Shopify : ${p.nom} publié (site, caisses, réseaux)`); enregistrer();
  dire(`${p.nom} est publié : Quable l'a envoyé à Shopify, le site et les caisses sont à jour.`, [`soin.html?c=${p.cle}`, 'Voir la fiche']);
}
function montrer(focus) { tiroir.hidden = false; document.body.classList.add('bo-fige'); focus?.focus(); }
function fermer() { tiroir.hidden = true; document.body.classList.remove('bo-fige'); }
function medias(cle) {
  const p = soin(cle);
  $('#medias').innerHTML = MEDIAS(p).map(([t, src, fmt, ou, auteur, droits, formats]) => `<li>${src ? `<img src="${src}" alt="" loading="lazy">` : `<span class="bo-glb">3D</span>`}<b>${t}</b><small>${fmt}</small>
    <dl><div><dt>Auteur</dt><dd>${auteur}</dd></div><div><dt>Droits</dt><dd>${droits}</dd></div><div><dt>Utilisé par</dt><dd>${ou}</dd></div><div><dt>Formats générés</dt><dd>${formats}</dd></div><div><dt>Mots-clés</dt><dd>${echap(p.plantes)}</dd></div></dl></li>`).join('');
}

// ---------------------------------------------------------------- Shopify : une page du site (CMS), avec aperçus Google et écrans
function ouvrirPage(f) {
  const [, nom, modele, url] = PAGES.find((x) => x[0] === f), s = seoDe(f);
  panneau.innerHTML = `<header><h2 id="ed-titre">${nom}</h2>${fermerBouton}</header>
    <p class="bo-app bo-app-shopify"><b>Shopify</b><span>page · modèle ${modele.toLowerCase()}</span><em>${BO.seo[f] ? `publiée, modifiée le ${jour(BO.seo[f].date)}` : 'publiée'}</em></p>
    <form id="page" class="bo-fiche">
      <label class="champ">Titre de la page (onglet et Google)<input name="titre" value="${echap(s.titre)}" maxlength="90"><small class="bo-compte" data-pour="titre"></small></label>
      <label class="champ">Description (Google)<textarea name="description" rows="3" maxlength="220">${echap(s.description)}</textarea><small class="bo-compte" data-pour="description"></small></label>
      <p class="champ">Adresse<code class="bo-url">maisonleone.fr${url}</code></p>
      <div class="bo-serp" aria-label="Aperçu dans Google"><small>Aperçu dans Google</small><span class="u">maisonleone.fr › ${url.split('/').filter(Boolean).join(' › ') || 'accueil'}</span><b id="serp-t"></b><p id="serp-d"></p></div>
      <div class="bo-ecrans"><div class="bo-segment" role="group" aria-label="Taille de l'aperçu">${[['mobile', 'Mobile'], ['tablette', 'Tablette'], ['ordinateur', 'Ordinateur']].map(([k, t], i) => `<button type="button" data-ecran="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
        <div class="bo-apercu mobile" id="apercu"><iframe src="${f}" title="Aperçu de la page ${nom}" loading="lazy" tabindex="-1"></iframe></div></div>
      <p class="bo-langues"><b>Langues</b><span class="etat">Français : publié</span><span class="etat peu">Anglais : à traduire</span></p>
      <div class="bo-actions">${valideur() ? '<button class="bouton" type="submit">Publier</button>' : '<p class="bo-alerte">Votre rôle ne permet pas de publier les contenus.</p>'}
        <a class="bo-lien" href="${f}" target="_blank" rel="noopener">Voir la page</a>${BO.seo[f] ? '<button class="bo-lien" type="button" id="seo-origine">Revenir au texte d\'origine</button>' : ''}</div>
    </form>`;
  const F = $('#page'), maj = () => {
    const t = F.titre.value.trim(), d = F.description.value.trim(), mt = mesure(t.length, 30, 60), md = mesure(d.length, 70, 160);
    $('#serp-t').textContent = t.length > 60 ? t.slice(0, 58) + '…' : t; $('#serp-d').textContent = d.length > 160 ? d.slice(0, 157) + '…' : d;
    $('[data-pour="titre"]').textContent = `${t.length} caractères : ${mt[1]} (entre 30 et 60)`; $('[data-pour="titre"]').className = `bo-compte ${mt[0]}`;
    $('[data-pour="description"]').textContent = `${d.length} caractères : ${md[1]} (entre 70 et 160)`; $('[data-pour="description"]').className = `bo-compte ${md[0]}`;
  };
  F.addEventListener('input', maj); maj();
  $$('[data-ecran]', F).forEach((b) => b.addEventListener('click', () => { $$('[data-ecran]', F).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#apercu').className = `bo-apercu ${b.dataset.ecran}`; }));
  F.addEventListener('submit', (e) => {
    e.preventDefault(); BO.seo[f] = { titre: F.titre.value.trim(), description: F.description.value.trim(), date: new Date().toISOString() };
    noter(`Shopify : page « ${nom} » publiée`); enregistrer(); fermer(); afficher();
    dire(`« ${nom} » est publiée : le nouveau titre s'affiche dans l'onglet du navigateur et dans Google.`, [f, 'Voir la page']);
  });
  $('#seo-origine')?.addEventListener('click', () => { delete BO.seo[f]; enregistrer(); fermer(); afficher(); dire(`« ${nom} » a retrouvé son texte d'origine.`); });
  montrer(F.titre);
}

// ---------------------------------------------------------------- Shopify POS : la caisse d'une boutique
function caisse() {
  const id = +$('#pos-b').value, p = soin($('#pos-s').value), b = BOUTIQUES.find((x) => x.id === id), n = quantite(p.cle, id);
  const proches = BOUTIQUES.filter((x) => x.id !== id).map((x) => [x, km(b, x), quantite(p.cle, x.id)]).filter((x) => x[2] > 0).sort((u, v) => u[1] - v[1]).slice(0, 4);
  const ventes = BO.ventesPos.filter((x) => x.boutique === id).slice(0, 6);
  $('#pos').innerHTML = `
    <section class="bo-pos-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="600" height="750">
      <div><h2>${echap(p.nom)}</h2><p class="bo-note">${echap(p.fonction)}</p>
        <label class="champ">Contenance<select id="pos-c">${p.contenances.map((c, i) => `<option value="${i}">${c} · ${euros(p.prix[i])}</option>`).join('')}</select></label>
        <p class="bo-ici ${n > 3 ? '' : n ? 'peu' : 'non'}"><b>${n}</b> en rayon ici</p>
        <div class="bo-actions"><button class="bouton" type="button" id="encaisser"${n ? '' : ' disabled'}>Encaisser</button></div></div></section>
    <section class="bo-pos-reseau"><h2>Ailleurs dans le réseau</h2>
      <ul class="bo-liste"><li><span><b>Entrepôt</b>expédition sous 48 h</span><em>${entrepot(p.cle)}</em></li>${proches.map(([x, d, q]) => `<li><span><b>${x.ville}</b>à ${d} km</span><em>${q}</em></li>`).join('')}</ul>
      <form id="oms" class="bo-oms"><h3>Commander pour la cliente</h3>
        <label class="champ">Nom de la cliente<input name="nom" placeholder="Prénom et initiale" autocomplete="off"></label>
        <fieldset class="bo-cases"><legend>Réception</legend><label><input type="radio" name="rec" value="domicile" checked> Chez elle</label><label><input type="radio" name="rec" value="boutique"> Ici, sous 48 h</label></fieldset>
        <button class="bouton second" type="submit">Commander depuis l'entrepôt</button></form></section>
    <section class="bo-pos-ventes"><h2>Ventes du jour, ${b.ville}</h2><ul class="bo-liste">${ventes.map((x) => `<li><span><b>${heure(x.date)} · ${echap(x.nom)}</b>${x.contenance}</span><em>${euros(x.prix)}</em></li>`).join('') || '<li><span>Aucune vente encaissée sur cette maquette.</span></li>'}</ul></section>`;
  $('#encaisser').addEventListener('click', () => {
    const i = +$('#pos-c').value; (BO.stocks[p.cle] ||= {})[id] = n - 1;
    BO.ventesPos.unshift({ boutique: id, cle: p.cle, nom: p.nom, contenance: p.contenances[i], prix: p.prix[i], date: new Date().toISOString() });
    noter(`Shopify POS → Odoo : ${p.nom} vendu à ${b.ville} (reste ${n - 1})`); enregistrer(); caisse();
    dire(`Vente encaissée. Odoo a retiré le soin du stock de ${b.ville} : ${n - 1} en rayon, le site l'affiche déjà.`, [`soin.html?c=${p.cle}`, 'Voir la fiche']);
  });
  $('#oms').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target), i = +$('#pos-c').value, numero = `ML-2612-${String(4900 + BO.magasin.length).padStart(4, '0')}`;
    BO.magasin.unshift({ numero, client: f.get('nom').trim() || 'Cliente en boutique', mail: '', mode: 'magasin', boutique: id, reception: f.get('rec'), depuis: 'entrepot',
      lignes: [{ cle: p.cle, contenance: p.contenances[i], q: 1, nom: p.nom, prix: p.prix[i] }], total: p.prix[i], date: new Date().toISOString() });
    noter(`Shopify POS : ${p.nom} commandé depuis ${b.ville} (Order in Store)`); enregistrer(); caisse();
    dire(`Commande ${numero} créée depuis la caisse : l'entrepôt la prépare.`, ['#oms-commandes', 'Voir les commandes']);
  });
}

// ---------------------------------------------------------------- Odoo : stocks d'une boutique
function lignesStock(id) {
  $('#stock-l').innerHTML = PRODUITS.map((p) => { const n = quantite(p.cle, id), e = n > 3 ? ['', 'En stock'] : n > 0 ? ['peu', 'Dernières pièces'] : ['non', 'Sur commande'];
    return `<tr><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><b>${echap(p.nom)}</b></span></td><td>${entrepot(p.cle)}</td>
      <td><input class="bo-qte" type="number" min="0" max="999" value="${n}" data-cle="${p.cle}" aria-label="Quantité de ${echap(p.nom)}"></td><td><span class="etat ${e[0]}">${e[1]}</span></td></tr>`; }).join('');
}

// ---------------------------------------------------------------- rôles et navigation entre les vues
function role() {
  $$('.bo-nav a').forEach((a) => { a.hidden = !permis(a.dataset.vue); });
  $$('.bo-groupe').forEach((g) => { let n = g.nextElementSibling, vu = false; while (n && n.tagName === 'A') { vu ||= !n.hidden; n = n.nextElementSibling; } g.hidden = !vu; });
}
function afficher() {
  let v = location.hash.slice(1); v = ALIAS[v] || v; if (!VUES[v] || !permis(v)) v = 'tableau';
  main.innerHTML = VUES[v](); $$('.bo-nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.vue === v)); if (etat.focus) main.focus();
  if (v === 'pim-fiches') { lignesProduits(); $('#cherche').addEventListener('input', (e) => lignesProduits(e.target.value)); }
  if (v === 'pim-medias') { const s = $('#soin-m'); medias(s.value); s.addEventListener('change', () => medias(s.value)); }
  if (v === 'pos-caisse') { caisse(); $('#pos-b').addEventListener('change', (e) => { BO.posBoutique = +e.target.value; enregistrer(); caisse(); }); $('#pos-s').addEventListener('change', (e) => { etat.posSoin = e.target.value; caisse(); }); }
  if (v === 'erp-stocks') {
    const s = $('#boutique'); if (etat.boutique != null) s.value = etat.boutique; lignesStock(+s.value);
    s.addEventListener('change', () => lignesStock(+s.value));
    $('#stock-ok').addEventListener('click', () => { const id = +s.value;
      $$('.bo-qte').forEach((i) => { (BO.stocks[i.dataset.cle] ||= {})[id] = Math.max(0, parseInt(i.value, 10) || 0); });
      noter(`Odoo → Shopify : stocks de ${ville(id)} mis à jour`); enregistrer(); dire(`Stocks de ${ville(id)} enregistrés : Odoo les a transmis à Shopify, le site affiche les nouvelles quantités.`); });
  }
  if (v === 'oms-commandes') $$('[data-commande]').forEach((s) => s.addEventListener('change', () => { BO.statuts[s.dataset.commande] = s.value; enregistrer(); dire(`${s.dataset.commande} : ${s.value.toLowerCase()}.`); }));
  etat.focus = true; etat.boutique = null;
}
const etat = { focus: false, boutique: null, posSoin: null };
const choixRole = $('#role');
choixRole.innerHTML = Object.entries(ROLES).map(([k, [n]]) => `<option value="${k}"${k === BO.role ? ' selected' : ''}>${n}</option>`).join('');
choixRole.addEventListener('change', () => { BO.role = choixRole.value; enregistrer(); role(); afficher(); dire(`Vous êtes connectée en tant que ${ROLES[BO.role][0].toLowerCase()} : le menu ne garde que vos outils.`); });
addEventListener('hashchange', () => { fermer(); afficher(); });
main.addEventListener('click', (e) => {
  const m = e.target.closest('[data-modifier]'); if (m) ouvrir(m.dataset.modifier);
  const pg = e.target.closest('[data-page]'); if (pg) ouvrirPage(pg.dataset.page);
  const pu = e.target.closest('[data-publier]'); if (pu) { const p = soin(pu.dataset.publier); publier(p, BO.brouillons[p.cle].modif); afficher(); }
  const rj = e.target.closest('[data-rejeter]');
  if (rj) { const p = soin(rj.dataset.rejeter), motif = $(`[data-motif="${p.cle}"]`)?.value.trim() || 'à reprendre';
    Object.assign(BO.brouillons[p.cle], { renvoye: true, motif }); noter(`Quable : ${p.nom} renvoyé à sa responsable (${motif})`); enregistrer(); afficher();
    dire(`${p.nom} est renvoyé à sa responsable de gamme : « ${motif} ». La fiche publiée ne change pas.`); }
  const px = e.target.closest('[data-prix]');
  if (px) { const p = soin(px.dataset.prix), prix = $$(`[data-prix-de="${p.cle}"]`).map((i, k) => Math.max(0, Math.round(parseFloat(i.value) * 100) / 100 || p.prix[k]));
    BO.produits[p.cle] = { ...BO.produits[p.cle], prix }; p.prix = prix; noter(`Shopify : prix de ${p.nom} mis à jour (site, caisses, catalogues)`); enregistrer();
    dire(`Prix de ${p.nom} enregistré : le site et les caisses l'affichent.`, [`soin.html?c=${p.cle}`, 'Voir la fiche']); }
  const tr = e.target.closest('[data-transfert]');
  if (tr) { const [cle, id, q] = tr.dataset.transfert.split('|'), p = soin(cle), n = quantite(cle, +id) + +q;
    (BO.stocks[cle] ||= {})[+id] = n; BO.transferts.unshift({ nom: p.nom, ville: ville(+id), q: +q, date: new Date().toISOString() });
    noter(`Odoo : transfert de ${q} ${p.nom} vers ${ville(+id)}`); enregistrer(); afficher(); dire(`Transfert créé : ${q} ${p.nom} pour ${ville(+id)}. Le site affiche « En stock ».`, [`soin.html?c=${cle}`, 'Voir la fiche']); }
  const b = e.target.closest('[data-boutique]'); if (b) etat.boutique = +b.dataset.boutique;
});
tiroir.addEventListener('click', (e) => { if (e.target.closest('[data-fermer]')) fermer(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tiroir.hidden) fermer(); });
role(); afficher();
