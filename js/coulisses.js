// Maison Léone — les coulisses : la maquette des outils de l'équipe, tels que l'agence les recommande.
//   Quable (PIM / DAM) : les fiches et les médias, avec une validation avant publication.
//   Shopify (CMS / OMS) : les commandes et les canaux de vente.
//   Odoo (ERP) : les stocks de l'entrepôt et des 50 boutiques, le réassort.
//   HubSpot (CRM) : les clientes, les segments, les campagnes.
// Chaque outil est redessiné aux couleurs de la maison (ce ne sont pas leurs vraies interfaces). Ce qui est publié ici s'applique au site.
import { PRODUITS, BOUTIQUES, BESOINS } from './data.js';
import { $, $$, euros, nomGamme, commandes, compte, quantite, backoffice, enLigne, meilleures } from './commun.js';
import { ECOSYSTEME, FLUX } from './ecosysteme.js';

const main = $('#bo-contenu'), tiroir = $('#tiroir'), panneau = $('#panneau');
const BO = backoffice.etat; BO.statuts ||= {}; BO.brouillons ||= {}; BO.transferts ||= []; BO.historique ||= [];
const ref = (p) => `ML-${String(PRODUITS.indexOf(p) + 1).padStart(3, '0')}`;
const total = (p) => BOUTIQUES.reduce((s, b) => s + quantite(p.cle, b.id), 0);
const CANAUX = [['site', 'Site'], ['caisses', '50 boutiques'], ['instagram', 'Instagram'], ['pinterest', 'Pinterest'], ['google', 'Google']];
const canaux = (p) => ({ caisses: true, instagram: true, pinterest: true, google: true, ...(p.canaux || {}), site: enLigne(p) });
const villes = [...BOUTIQUES].sort((a, b) => a.ville.localeCompare(b.ville, 'fr'));
const ville = (id) => BOUTIQUES.find((b) => b.id === id)?.ville || '';
const echap = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jour = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
function dire(texte, lien) {
  const z = $('#annonce'); z.innerHTML = `<span>${texte}</span>${lien ? `<a href="${lien[0]}">${lien[1]}</a>` : ''}`; z.classList.add('vu');
  clearTimeout(dire.t); dire.t = setTimeout(() => z.classList.remove('vu'), 6000);
}
function enregistrer() { backoffice.ecrire(BO); }
const noter = (texte) => { BO.historique.unshift({ texte, date: new Date().toISOString() }); BO.historique.length = Math.min(BO.historique.length, 30); };

// l'en-tête de chaque vue : l'outil, son rôle, d'où viennent les données et où elles vont
const OUTILS = {
  quable: ['Quable', 'PIM / DAM', 'reçoit les fiches des responsables de gamme, publie vers Shopify'],
  shopify: ['Shopify', 'CMS / OMS', 'reçoit les fiches de Quable et les stocks d\'Odoo, vend sur le site, en boutique et sur les réseaux'],
  odoo: ['Odoo', 'ERP', 'tient les stocks, les envoie à Shopify, reçoit les ventes'],
  hubspot: ['HubSpot', 'CRM', 'reçoit clientes et commandes de Shopify, envoie lettres et rappels'],
};
const tete = (o, titre, chapo) => `<p class="bo-app bo-app-${o}"><b>${OUTILS[o][0]}</b><span>${OUTILS[o][1]}</span><em>${OUTILS[o][2]}</em></p><h1>${titre}</h1><p class="bo-chapo">${chapo}</p>`;

// ---------------------------------------------------------------- données d'exemple (fictives), complétées par ce qui se passe sur le site
const EXEMPLES = [
  ['ML-2612-4821', 'Camille R.', 'camille.r@exemple.fr', 'retrait', 6, [['renaissance', '250 ml', 1], ['rosee', '125 ml', 1]], 'mature'],
  ['ML-2612-4817', 'Inès B.', 'ines.b@exemple.fr', 'livraison', null, [['sh-nature', '500 ml', 2], ['baume', '250 ml', 1]], 'densite'],
  ['ML-2612-4809', 'Hélène M.', 'helene.m@exemple.fr', 'reservation', 17, [['opulence', '50 ml', 1]], 'seche'],
  ['ML-2612-4790', 'Sarah K.', 'sarah.k@exemple.fr', 'livraison', null, [['lait', '500 ml', 1], ['huile', '125 ml', 1], ['brume', '125 ml', 1]], 'seche'],
  ['ML-2612-4776', 'Marie D.', 'marie.d@exemple.fr', 'retrait', 32, [['elixir-jardin', '30 ml', 1]], 'sensible'],
].map(([numero, client, mail, mode, boutique, lignes, besoin], i) => {
  const L = lignes.map(([cle, contenance, q]) => { const p = PRODUITS.find((x) => x.cle === cle); return { cle, contenance, q, nom: p.nom, prix: p.prix[Math.max(0, p.contenances.indexOf(contenance))] }; });
  return { numero, client, mail, mode, boutique, besoin, lignes: L, total: L.reduce((s, l) => s + l.prix * l.q, 0), date: new Date(Date.now() - (i + 1) * 5.3e6).toISOString(), exemple: true };
});
const toutes = () => [...commandes.liste().map((c) => ({ ...c, mail: c.client?.mail, client: [c.client?.prenom, c.client?.nom?.[0] && c.client.nom[0] + '.'].filter(Boolean).join(' ') || 'Cliente du site' })), ...EXEMPLES];
const MODES = { livraison: 'Livraison', retrait: 'Retrait en boutique', reservation: 'Réservation' };
const STATUTS = ['À préparer', 'Prête', 'Remise à la cliente'];
const entrepot = (cle) => { let h = 7; for (const c of cle) h = (h * 31 + c.charCodeAt(0)) % 997; return 120 + (h % 280); };   // stock central fictif

// les contacts du CRM : clientes des commandes, inscrites à la lettre, visiteuse qui a fait le diagnostic
function contacts() {
  const L = toutes().map((c) => ({ nom: c.client, mail: c.mail || '', source: c.exemple ? 'Commande (exemple)' : 'Commande en ligne', boutique: c.boutique, achats: 1, montant: c.total, besoin: c.besoin, lettre: !c.exemple ? false : c.numero.endsWith('1') || c.numero.endsWith('9') || c.numero.endsWith('0'), date: c.date }));
  for (const m of lire('leone-lettre', [])) L.unshift({ nom: m.mail.split('@')[0], mail: m.mail, source: 'Lettre (site)', boutique: compte.lire().boutique, achats: 0, montant: 0, lettre: true, date: m.date });
  const d = lire('leone-diagnostic', null);
  if (d) L.unshift({ nom: compte.lire().prenom || 'Visiteuse du site', mail: '', source: 'Diagnostic (site)', boutique: compte.lire().boutique, achats: 0, montant: 0, besoin: d.besoin, lettre: false, date: d.date });
  return L;
}

// ---------------------------------------------------------------- les vues
const statut = (p) => BO.brouillons[p.cle] ? ['a-valider', 'À valider'] : BO.produits[p.cle] ? ['publie', 'Publié, modifié'] : ['publie', 'Publié'];
const MEDIAS = (p) => [['Photo catalogue', `assets/packs/${p.cle}.webp`, 'WebP · 600 × 750', 'site, Shopify, réseaux'], ['Étiquette', `assets/labels/${p.cle}.webp`, 'WebP · impression', 'vue 3D, Shopify'],
  ['Vernis sélectif', `assets/labels/${p.cle}-vernis.webp`, 'WebP · niveaux de gris', 'vue 3D'], ['Fenêtre', `assets/fen/${p.cle}.svg`, 'SVG · vectoriel', 'site, cartes'],
  ['Modèle 3D', null, 'GLB · Blender', 'site'], ...(RESEAUX[p.cle] ? [['Photo réseaux', `assets/reseaux/${RESEAUX[p.cle]}.webp`, 'WebP · 600 × 600', 'Instagram, Pinterest']] : [])];
const RESEAUX = { renaissance: 'renaissance', 'elixir-jardin': 'elixir-jardin', 'sh-nature': 'shampoing-nature', 'terre-rouge': 'terre-rouge' };

const VUES = {
  tableau() {
    const ruptures = []; PRODUITS.forEach((p) => BOUTIQUES.forEach((b) => { if (quantite(p.cle, b.id) === 0) ruptures.push([p, b]); }));
    const C = toutes(), aPreparer = C.filter((c) => (BO.statuts[c.numero] || STATUTS[0]) === STATUTS[0]), av = Object.keys(BO.brouillons).length;
    return `<h1>Vue d'ensemble</h1><p class="bo-chapo">Les quatre outils de l'équipe, et ce qui demande votre attention aujourd'hui.</p>
      <div class="bo-chiffres">
        <a href="#pim-validation" class="q"><small>Quable</small><b>${av}</b><span>fiche${av > 1 ? 's' : ''} à valider</span></a>
        <a href="#oms-commandes" class="s"><small>Shopify</small><b>${aPreparer.length}</b><span>commandes à préparer</span></a>
        <a href="#erp-reassort" class="o"><small>Odoo</small><b>${ruptures.length}</b><span>ruptures en boutique</span></a>
        <a href="#crm-contacts" class="h"><small>HubSpot</small><b>${contacts().length}</b><span>contacts</span></a>
      </div>
      <div class="bo-deux">
        <section class="bo-bloc"><h2>Dernières commandes</h2><p class="bo-note">Shopify : en ligne, en retrait et en réservation.</p>
          <ul class="bo-liste">${C.slice(0, 5).map((c) => `<li><span><b>${c.numero}</b>${echap(c.client)} · ${MODES[c.mode]}</span><em>${euros(c.total)}</em></li>`).join('')}</ul></section>
        <section class="bo-bloc"><h2>Journal</h2><p class="bo-note">Ce qui a été fait dans les outils, et ce qui en est parti.</p>
          <ul class="bo-liste">${BO.historique.slice(0, 6).map((h) => `<li><span><b>${jour(h.date)}</b>${echap(h.texte)}</span></li>`).join('') || '<li><span>Rien pour l\'instant. Modifiez une fiche dans Quable, ou créez un transfert dans Odoo.</span></li>'}</ul></section>
      </div>`;
  },
  'pim-fiches'() {
    return `<div class="bo-entete"><div>${tete('quable', 'Fiches produits', 'Une fiche par soin, saisie une fois. Une fiche modifiée attend sa validation ; une fois publiée, elle part vers Shopify, le site et les caisses.')}</div>
        <label class="champ bo-cherche">Chercher<input type="search" id="cherche" placeholder="Nom, famille, référence…"></label></div>
      <div class="bo-table"><table><caption class="cache">Les ${PRODUITS.length} fiches</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Famille</th><th scope="col">Prix</th><th scope="col">Médias</th><th scope="col">Canaux</th><th scope="col">Statut</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody id="lignes"></tbody></table></div>`;
  },
  'pim-medias'() {
    return `<div class="bo-entete"><div>${tete('quable', 'Médias', 'La médiathèque : chaque image et chaque fichier d\'un soin, au même endroit, avec les canaux qui l\'utilisent.')}</div>
        <label class="champ bo-cherche">Soin<select id="soin-m">${PRODUITS.map((p) => `<option value="${p.cle}">${echap(p.nom)}</option>`).join('')}</select></label></div>
      <ul class="bo-medias" id="medias"></ul>`;
  },
  'pim-validation'() {
    const L = Object.entries(BO.brouillons);
    return `${tete('quable', 'À valider', 'Les fiches modifiées par un responsable de gamme. Rien ne change sur le site tant qu\'elles ne sont pas validées.')}
      <div class="bo-table"><table><caption class="cache">Fiches à valider</caption><thead><tr><th scope="col">Soin</th><th scope="col">Modifié par</th><th scope="col">Changements</th><th scope="col"><span class="cache">Actions</span></th></tr></thead>
      <tbody>${L.map(([cle, b]) => { const p = PRODUITS.find((x) => x.cle === cle), ch = Object.keys(b.modif).filter((k) => JSON.stringify(b.modif[k]) !== JSON.stringify(p[k]));
        return `<tr><td><span class="bo-soin"><img src="assets/packs/${cle}.webp" alt="" width="40" height="50"><b>${echap(p.nom)}</b></span></td><td>${echap(b.auteur)}<small>${jour(b.date)}</small></td>
          <td>${ch.map((k) => ({ nom: 'nom', fonction: 'fonction', pourQui: 'pour qui', geste: 'geste', prix: 'prix', enLigne: 'mise en ligne', canaux: 'canaux' }[k])).join(', ') || 'aucun'}</td>
          <td><span class="bo-boutons"><button class="bouton" type="button" data-publier="${cle}">Valider et publier</button><button class="bo-lien" type="button" data-rejeter="${cle}">Rejeter</button></span></td></tr>`; }).join('')
        || '<tr><td colspan="4">Aucune fiche en attente. Modifiez une fiche, puis « Envoyer en validation ».</td></tr>'}</tbody></table></div>`;
  },
  'oms-commandes'() {
    return `${tete('shopify', 'Commandes', 'Les commandes passées sur ce site apparaissent ici, avec cinq commandes d\'exemple. Chaque commande part vers Odoo (stock) et HubSpot (cliente).')}
      <div class="bo-table"><table><caption class="cache">Commandes</caption>
        <thead><tr><th scope="col">Numéro</th><th scope="col">Cliente</th><th scope="col">Réception</th><th scope="col">Soins</th><th scope="col">Total</th><th scope="col">Statut</th></tr></thead>
        <tbody>${toutes().map((c) => `<tr><td><b>${c.numero}</b>${c.exemple ? '<small>exemple</small>' : ''}</td><td>${echap(c.client)}</td>
          <td>${MODES[c.mode]}${c.mode !== 'livraison' && c.boutique != null ? `<small>${ville(c.boutique)}</small>` : ''}</td>
          <td>${c.lignes.map((l) => `${l.q} × ${echap(l.nom)}`).join('<br>')}</td><td>${euros(c.total)}</td>
          <td><select class="simple" data-commande="${c.numero}" aria-label="Statut de ${c.numero}">${STATUTS.map((s) => `<option${(BO.statuts[c.numero] || STATUTS[0]) === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`;
  },
  'oms-canaux'() {
    const n = (k) => PRODUITS.filter((p) => canaux(p)[k]).length;
    return `${tete('shopify', 'Canaux de vente', 'Où chaque soin est en vente. Le choix se fait sur la fiche, dans Quable ; Shopify diffuse.')}
      <div class="bo-chiffres">${CANAUX.map(([k, t]) => `<div class="s"><small>${t}</small><b>${n(k)} / ${PRODUITS.length}</b><span>soins en vente</span></div>`).join('')}</div>
      <section class="bo-bloc"><h2>Catalogue prêt à importer</h2><p>Les 48 soins et leurs ${PRODUITS.reduce((s, p) => s + p.contenances.length, 0)} contenances, aux formats attendus par les outils :</p>
        <ul class="bo-exports"><li><a class="bo-lien" href="exports/shopify-produits.csv" download>shopify-produits.csv</a><span>import des produits dans Shopify</span></li>
          <li><a class="bo-lien" href="exports/flux-catalogue.tsv" download>flux-catalogue.tsv</a><span>catalogue pour Meta (Instagram, Facebook), Pinterest et Google Merchant Center</span></li></ul></section>`;
  },
  'erp-stocks'() {
    return `<div class="bo-entete"><div>${tete('odoo', 'Stocks des boutiques', 'Le stock de chaque boutique. Odoo le transmet à Shopify : c\'est lui que le site affiche sur les fiches et pour la réservation.')}</div>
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
  'crm-contacts'() {
    const L = contacts();
    return `${tete('hubspot', 'Contacts', 'Une fiche par cliente : ses achats en ligne et en boutique, son besoin (diagnostic), son accord pour la lettre. Les inscriptions et diagnostics faits sur ce site apparaissent ici.')}
      <div class="bo-table"><table><caption class="cache">Contacts</caption>
        <thead><tr><th scope="col">Contact</th><th scope="col">Source</th><th scope="col">Boutique</th><th scope="col">Achats</th><th scope="col">Besoin</th><th scope="col">Lettre</th></tr></thead>
        <tbody>${L.map((c) => `<tr><td><b>${echap(c.nom)}</b><small>${echap(c.mail) || 'adresse non donnée'}</small></td><td>${c.source}<small>${jour(c.date)}</small></td><td>${c.boutique != null ? ville(c.boutique) : '—'}</td>
          <td>${c.achats ? `${c.achats} · ${euros(c.montant)}` : '—'}</td><td>${c.besoin ? BESOINS[c.besoin] : '—'}</td><td><span class="etat ${c.lettre ? '' : 'non'}">${c.lettre ? 'Inscrite' : 'Non'}</span></td></tr>`).join('')}</tbody></table></div>
      <p class="bo-note" style="margin-top:1rem">Maquette : les contacts d'exemple sont fictifs ; ceux du site restent dans ce navigateur.</p>`;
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
  flux() {
    return `<h1>Écosystème et flux</h1><p class="bo-chapo">D'où viennent les données, où elles vont. Une fiche saisie une fois dans Quable, un stock tenu dans Odoo, des ventes dans Shopify, des clientes dans HubSpot.</p>
      <figure class="bo-eco">${ECOSYSTEME}<figcaption>Tarifs publics relevés en décembre 2026, à revérifier avant signature. Quable est sur devis. La caisse Shopify POS Pro coûte 79 € par mois et par boutique, soit environ 3 950 € par mois pour 50 boutiques ; POS Lite, inclus, suffit pour vendre et partager le stock.</figcaption></figure>
      <dl class="bo-flux">${FLUX.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>`;
  },
};
const ALIAS = { produits: 'pim-fiches', commandes: 'oms-commandes', stocks: 'erp-stocks', canaux: 'flux' };

// ---------------------------------------------------------------- Quable : la liste, la fiche, la validation
function lignesProduits(filtre = '') {
  const t = filtre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  $('#lignes').innerHTML = PRODUITS.filter((p) => !t || `${p.nom} ${nomGamme[p.gamme]} ${ref(p)}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(t)).map((p) => {
    const c = canaux(p), [cl, st] = statut(p);
    return `<tr${enLigne(p) ? '' : ' class="eteint"'}><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><span><b>${echap(p.nom)}</b><small>${ref(p)} · ${p.contenances.join(', ')}</small></span></span></td>
      <td>${nomGamme[p.gamme]}</td><td>${p.prix.length > 1 ? 'dès ' : ''}${euros(Math.min(...p.prix))}</td><td>${MEDIAS(p).length}</td>
      <td><span class="bo-canaux">${CANAUX.map(([k, n]) => `<span class="${c[k] ? 'oui' : 'non'}" title="${n}${c[k] ? '' : ' : désactivé'}">${n}</span>`).join('')}</span></td>
      <td><span class="bo-statut ${cl}">${st}</span></td><td><button class="bo-lien" type="button" data-modifier="${p.cle}">Modifier<span class="cache"> ${echap(p.nom)}</span></button></td></tr>`;
  }).join('');
}
function ouvrir(cle) {
  const p = PRODUITS.find((x) => x.cle === cle), b = BO.brouillons[cle]?.modif || {}, v = (k) => b[k] ?? p[k], c = { ...canaux(p), ...(b.canaux || {}) };
  panneau.innerHTML = `<header><h2 id="ed-titre">${echap(p.nom)}</h2><button class="fermer" type="button" data-fermer aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <p class="bo-app bo-app-quable"><b>Quable</b><span>fiche ${ref(p)}</span><em>${BO.brouillons[cle] ? 'brouillon en attente de validation' : 'publiée'}</em></p>
    <form id="fiche" class="bo-fiche">
      <img class="bo-photo" src="assets/packs/${p.cle}.webp" alt="" width="600" height="750">
      <label class="champ">Nom<input name="nom" value="${echap(v('nom'))}" required></label>
      <label class="champ">Fonction<input name="fonction" value="${echap(v('fonction'))}"></label>
      <label class="champ">Pour qui<textarea name="pourQui" rows="2">${echap(v('pourQui'))}</textarea></label>
      <label class="champ">Le geste<textarea name="geste" rows="3">${echap(v('geste'))}</textarea></label>
      <fieldset class="bo-prix"><legend>Prix</legend>${p.contenances.map((ct, i) => `<label class="champ">${ct}<input name="prix${i}" type="number" step="0.1" min="0" value="${(v('prix'))[i]}" inputmode="decimal"></label>`).join('')}</fieldset>
      <fieldset class="bo-cases"><legend>En vente sur</legend>${CANAUX.map(([k, n]) => `<label><input type="checkbox" name="canal-${k}"${c[k] ? ' checked' : ''}> ${n === 'Site' ? 'Le site' : n}</label>`).join('')}</fieldset>
      <details class="bo-inci"><summary>Ingrédients (liste de l'étiquette)</summary><p>${echap(p.inci)}</p><p class="bo-note">Ils viennent de la formule : on les modifie avec le laboratoire, pas ici.</p></details>
      <div class="bo-actions"><button class="bouton second" type="submit" name="action" value="valider">Envoyer en validation</button><button class="bouton" type="submit" name="action" value="publier">Valider et publier</button>
        <a class="bo-lien" href="soin.html?c=${p.cle}" target="_blank" rel="noopener">Voir la fiche sur le site</a>
        ${BO.produits[p.cle] ? `<button class="bo-lien" type="button" id="origine">Revenir à la fiche d'origine</button>` : ''}</div>
    </form>`;
  tiroir.hidden = false; document.body.classList.add('bo-fige'); $('input[name="nom"]', panneau).focus();
  $('#fiche').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target), cn = Object.fromEntries(CANAUX.map(([k]) => [k, f.has('canal-' + k)]));
    const modif = { nom: f.get('nom').trim() || p.nom, fonction: f.get('fonction').trim(), pourQui: f.get('pourQui').trim(), geste: f.get('geste').trim(),
                    prix: p.contenances.map((_, i) => Math.max(0, Math.round(parseFloat(f.get('prix' + i)) * 100) / 100 || p.prix[i])), enLigne: cn.site, canaux: cn };
    if (e.submitter?.value === 'publier') publier(p, modif);
    else { BO.brouillons[p.cle] = { modif, auteur: 'Responsable ' + nomGamme[p.gamme], date: new Date().toISOString() }; noter(`Quable : ${p.nom} envoyé en validation`); enregistrer();
           dire(`${p.nom} attend sa validation : le site ne change pas encore.`, ['#pim-validation', 'Voir les fiches à valider']); }
    fermer(); if ($('#lignes')) lignesProduits($('#cherche')?.value || '');
  });
  $('#origine')?.addEventListener('click', () => { delete BO.produits[p.cle]; delete BO.brouillons[p.cle]; enregistrer(); location.reload(); });
}
function publier(p, modif) {
  BO.produits[p.cle] = modif; delete BO.brouillons[p.cle]; Object.assign(p, modif);
  noter(`Quable → Shopify : ${p.nom} publié (site, caisses, réseaux)`); enregistrer();
  dire(`${p.nom} est publié : Quable l'a envoyé à Shopify, le site et les caisses sont à jour.`, [`soin.html?c=${p.cle}`, 'Voir la fiche']);
}
function fermer() { tiroir.hidden = true; document.body.classList.remove('bo-fige'); }
function medias(cle) {
  const p = PRODUITS.find((x) => x.cle === cle);
  $('#medias').innerHTML = MEDIAS(p).map(([t, src, fmt, ou]) => `<li>${src ? `<img src="${src}" alt="" loading="lazy">` : `<span class="bo-glb">3D</span>`}<b>${t}</b><small>${fmt}</small><small>Utilisé par : ${ou}</small></li>`).join('');
}

// ---------------------------------------------------------------- Odoo : stocks d'une boutique
function lignesStock(id) {
  $('#stock-l').innerHTML = PRODUITS.map((p) => { const n = quantite(p.cle, id), e = n > 3 ? ['', 'En stock'] : n > 0 ? ['peu', 'Dernières pièces'] : ['non', 'Sur commande'];
    return `<tr><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><b>${echap(p.nom)}</b></span></td><td>${entrepot(p.cle)}</td>
      <td><input class="bo-qte" type="number" min="0" max="999" value="${n}" data-cle="${p.cle}" aria-label="Quantité de ${echap(p.nom)}"></td><td><span class="etat ${e[0]}">${e[1]}</span></td></tr>`; }).join('');
}

// ---------------------------------------------------------------- navigation entre les vues
function afficher() {
  let v = location.hash.slice(1); v = ALIAS[v] || v; if (!VUES[v]) v = 'tableau';
  main.innerHTML = VUES[v](); $$('.bo-nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.vue === v)); if (etat.focus) main.focus();
  if (v === 'pim-fiches') { lignesProduits(); $('#cherche').addEventListener('input', (e) => lignesProduits(e.target.value)); }
  if (v === 'pim-medias') { const s = $('#soin-m'); medias(s.value); s.addEventListener('change', () => medias(s.value)); }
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
const etat = { focus: false, boutique: null };
addEventListener('hashchange', () => { fermer(); afficher(); });
main.addEventListener('click', (e) => {
  const m = e.target.closest('[data-modifier]'); if (m) ouvrir(m.dataset.modifier);
  const pu = e.target.closest('[data-publier]'); if (pu) { const p = PRODUITS.find((x) => x.cle === pu.dataset.publier); publier(p, BO.brouillons[p.cle].modif); afficher(); }
  const rj = e.target.closest('[data-rejeter]'); if (rj) { const p = PRODUITS.find((x) => x.cle === rj.dataset.rejeter); delete BO.brouillons[p.cle]; noter(`Quable : modification de ${p.nom} rejetée`); enregistrer(); afficher(); dire(`Modification de ${p.nom} rejetée : la fiche publiée reste inchangée.`); }
  const tr = e.target.closest('[data-transfert]');
  if (tr) { const [cle, id, q] = tr.dataset.transfert.split('|'), p = PRODUITS.find((x) => x.cle === cle), n = quantite(cle, +id) + +q;
    (BO.stocks[cle] ||= {})[+id] = n; BO.transferts.unshift({ nom: p.nom, ville: ville(+id), q: +q, date: new Date().toISOString() });
    noter(`Odoo : transfert de ${q} ${p.nom} vers ${ville(+id)}`); enregistrer(); afficher(); dire(`Transfert créé : ${q} ${p.nom} pour ${ville(+id)}. Le site affiche « En stock ».`, [`soin.html?c=${cle}`, 'Voir la fiche']); }
  const b = e.target.closest('[data-boutique]'); if (b) etat.boutique = +b.dataset.boutique;
});
tiroir.addEventListener('click', (e) => { if (e.target.closest('[data-fermer]')) fermer(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tiroir.hidden) fermer(); });
afficher();
