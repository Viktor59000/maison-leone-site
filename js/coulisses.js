// Maison Léone — les coulisses : maquette du back-office (l'interface Shopify recommandée, redessinée aux couleurs de la maison).
// Ce qui s'enregistre ici s'applique au site : prix, textes, mise en ligne, stocks. C'est la démonstration de la « fiche unique ».
import { PRODUITS, BOUTIQUES, GAMMES } from './data.js';
import { $, $$, el, euros, nomGamme, commandes, quantite, backoffice, enLigne, meilleures } from './commun.js';
import { ECOSYSTEME, FLUX } from './ecosysteme.js';

const main = $('#bo-contenu'), tiroir = $('#tiroir'), panneau = $('#panneau');
const BO = backoffice.etat; BO.statuts ||= {};
const ref = (p) => `ML-${String(PRODUITS.indexOf(p) + 1).padStart(3, '0')}`;
const total = (p) => BOUTIQUES.reduce((s, b) => s + quantite(p.cle, b.id), 0);
const CANAUX = [['site', 'Site'], ['caisses', '50 boutiques'], ['instagram', 'Instagram'], ['pinterest', 'Pinterest'], ['google', 'Google']];
const canaux = (p) => ({ caisses: true, instagram: true, pinterest: true, google: true, ...(p.canaux || {}), site: enLigne(p) });
const villes = [...BOUTIQUES].sort((a, b) => a.ville.localeCompare(b.ville, 'fr'));
const echap = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function dire(texte, lien) {
  const z = $('#annonce'); z.innerHTML = `<span>${texte}</span>${lien ? `<a href="${lien[0]}">${lien[1]}</a>` : ''}`; z.classList.add('vu');
  clearTimeout(dire.t); dire.t = setTimeout(() => z.classList.remove('vu'), 6000);
}
function enregistrer() { backoffice.ecrire(BO); }

// des commandes d'exemple, pour que le tableau ne soit pas vide ; celles passées sur le site s'y ajoutent
const EXEMPLES = [
  ['ML-2612-4821', 'Camille R.', 'retrait', 6, [['renaissance', '250 ml', 1], ['rosee', '125 ml', 1]]],
  ['ML-2612-4817', 'Inès B.', 'livraison', null, [['sh-nature', '500 ml', 2], ['baume', '250 ml', 1]]],
  ['ML-2612-4809', 'Hélène M.', 'reservation', 17, [['opulence', '50 ml', 1]]],
  ['ML-2612-4790', 'Sarah K.', 'livraison', null, [['lait', '500 ml', 1], ['huile', '125 ml', 1], ['brume', '125 ml', 1]]],
  ['ML-2612-4776', 'Marie D.', 'retrait', 32, [['elixir-jardin', '30 ml', 1]]],
].map(([numero, client, mode, boutique, lignes], i) => {
  const L = lignes.map(([cle, contenance, q]) => { const p = PRODUITS.find((x) => x.cle === cle); return { cle, contenance, q, nom: p.nom, prix: p.prix[Math.max(0, p.contenances.indexOf(contenance))] }; });
  return { numero, client, mode, boutique, lignes: L, total: L.reduce((s, l) => s + l.prix * l.q, 0), date: new Date(Date.now() - (i + 1) * 5.3e6).toISOString(), exemple: true };
});
const toutes = () => [...commandes.liste().map((c) => ({ ...c, client: [c.client?.prenom, c.client?.nom?.[0] && c.client.nom[0] + '.'].filter(Boolean).join(' ') || 'Cliente du site' })), ...EXEMPLES];
const MODES = { livraison: 'Livraison', retrait: 'Retrait en boutique', reservation: 'Réservation' };
const STATUTS = ['À préparer', 'Prête', 'Remise à la cliente'];

// ---------------------------------------------------------------- les vues
const VUES = {
  tableau() {
    const ruptures = []; PRODUITS.forEach((p) => BOUTIQUES.forEach((b) => { if (quantite(p.cle, b.id) === 0) ruptures.push([p, b]); }));
    const vend = new Set(meilleures.map((p) => p.cle)), vus = new Set(), urgent = ruptures.filter(([p]) => vend.has(p.cle) && !vus.has(p.cle) && vus.add(p.cle)).slice(0, 6);      // une ligne par soin
    const C = toutes(), aPreparer = C.filter((c) => (BO.statuts[c.numero] || STATUTS[0]) === STATUTS[0]);
    return `<h1>Tableau de bord</h1><p class="bo-chapo">Ce qui demande votre attention aujourd'hui, dans les 50 boutiques et en ligne.</p>
      <div class="bo-chiffres">
        <a href="#commandes"><b>${aPreparer.length}</b><span>commandes à préparer</span></a>
        <a href="#produits"><b>${PRODUITS.filter(enLigne).length} / ${PRODUITS.length}</b><span>soins en vente en ligne</span></a>
        <a href="#stocks"><b>${ruptures.length}</b><span>ruptures en boutique, sur ${PRODUITS.length * BOUTIQUES.length} références</span></a>
        <a href="#stocks"><b>${PRODUITS.reduce((s, p) => s + total(p), 0).toLocaleString('fr-FR')}</b><span>pièces en rayon</span></a>
      </div>
      <div class="bo-deux">
        <section class="bo-bloc"><h2>À réassortir en priorité</h2><p class="bo-note">Les meilleures ventes absentes d'une boutique.</p>
          <ul class="bo-liste">${urgent.map(([p, b]) => `<li><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50"><span><b>${p.nom}</b>${b.ville}</span><a class="bo-lien" href="#stocks" data-boutique="${b.id}">Voir le stock</a></li>`).join('') || '<li>Aucune rupture sur les meilleures ventes.</li>'}</ul></section>
        <section class="bo-bloc"><h2>Dernières commandes</h2><p class="bo-note">En ligne, en retrait et en réservation.</p>
          <ul class="bo-liste">${C.slice(0, 5).map((c) => `<li><span><b>${c.numero}</b>${echap(c.client)} · ${MODES[c.mode]}</span><em>${euros(c.total)}</em></li>`).join('')}</ul></section>
      </div>`;
  },
  produits() {
    return `<div class="bo-entete"><div><h1>Produits</h1><p class="bo-chapo">Une fiche par soin. Ce que vous enregistrez ici change le site, les caisses et les catalogues des réseaux.</p></div>
        <label class="champ bo-cherche">Chercher<input type="search" id="cherche" placeholder="Nom, famille, référence…"></label></div>
      <div class="bo-table"><table><caption class="cache">Les ${PRODUITS.length} soins</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Famille</th><th scope="col">Prix</th><th scope="col">En rayon</th><th scope="col">Canaux</th><th scope="col"><span class="cache">Action</span></th></tr></thead>
        <tbody id="lignes"></tbody></table></div>`;
  },
  commandes() {
    return `<h1>Commandes</h1><p class="bo-chapo">Les commandes passées sur ce site apparaissent ici, avec cinq commandes d'exemple.</p>
      <div class="bo-table"><table><caption class="cache">Commandes</caption>
        <thead><tr><th scope="col">Numéro</th><th scope="col">Cliente</th><th scope="col">Réception</th><th scope="col">Soins</th><th scope="col">Total</th><th scope="col">Statut</th></tr></thead>
        <tbody>${toutes().map((c) => `<tr><td><b>${c.numero}</b>${c.exemple ? '<small>exemple</small>' : ''}</td><td>${echap(c.client)}</td>
          <td>${MODES[c.mode]}${c.mode !== 'livraison' && c.boutique != null ? `<small>${BOUTIQUES.find((b) => b.id === c.boutique)?.ville || ''}</small>` : ''}</td>
          <td>${c.lignes.map((l) => `${l.q} × ${echap(l.nom)}`).join('<br>')}</td><td>${euros(c.total)}</td>
          <td><select class="simple" data-commande="${c.numero}" aria-label="Statut de ${c.numero}">${STATUTS.map((s) => `<option${(BO.statuts[c.numero] || STATUTS[0]) === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`;
  },
  stocks() {
    return `<div class="bo-entete"><div><h1>Stocks des boutiques</h1><p class="bo-chapo">Le stock de chaque boutique, celui que le site affiche sur les fiches et pour la réservation.</p></div>
        <label class="champ bo-cherche">Boutique<select id="boutique">${villes.map((b) => `<option value="${b.id}">${b.ville}</option>`).join('')}</select></label></div>
      <div class="bo-table"><table><caption class="cache">Stock de la boutique choisie</caption>
        <thead><tr><th scope="col">Soin</th><th scope="col">Famille</th><th scope="col">Quantité</th><th scope="col">Sur le site</th></tr></thead><tbody id="stock-l"></tbody></table></div>
      <p class="bo-actions"><button class="bouton" type="button" id="stock-ok">Enregistrer les quantités</button></p>`;
  },
  canaux() {
    return `<h1>Canaux et flux</h1><p class="bo-chapo">D'où viennent les données, où elles vont. Shopify est la source unique : chaque fiche est saisie une fois, puis distribuée partout.</p>
      <figure class="bo-eco">${ECOSYSTEME}<figcaption>Tarifs publics relevés en décembre 2026, à revérifier avant signature. La caisse Shopify POS Pro coûte 79 € par mois et par boutique : pour 50 boutiques, environ 3 950 € par mois. POS Lite, inclus, suffit pour partager le stock et gérer retraits et réservations.</figcaption></figure>
      <dl class="bo-flux">${FLUX.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
      <section class="bo-bloc"><h2>Catalogue prêt à importer</h2><p>Les 48 soins et leurs ${PRODUITS.reduce((s, p) => s + p.contenances.length, 0)} contenances, aux formats attendus par les outils :</p>
        <ul class="bo-exports"><li><a class="bo-lien" href="exports/shopify-produits.csv" download>shopify-produits.csv</a><span>import des produits dans Shopify</span></li>
          <li><a class="bo-lien" href="exports/flux-catalogue.tsv" download>flux-catalogue.tsv</a><span>catalogue pour Meta (Instagram, Facebook), Pinterest et Google Merchant Center</span></li></ul></section>`;
  },
};

// ---------------------------------------------------------------- produits : la liste, puis la fiche à modifier
function lignesProduits(filtre = '') {
  const t = filtre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  $('#lignes').innerHTML = PRODUITS.filter((p) => !t || `${p.nom} ${nomGamme[p.gamme]} ${ref(p)}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(t)).map((p) => {
    const c = canaux(p);
    return `<tr${enLigne(p) ? '' : ' class="eteint"'}><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><span><b>${echap(p.nom)}</b><small>${ref(p)} · ${p.contenances.join(', ')}</small></span></span></td>
      <td>${nomGamme[p.gamme]}</td><td>${p.prix.length > 1 ? 'dès ' : ''}${euros(Math.min(...p.prix))}</td><td>${total(p)}</td>
      <td><span class="bo-canaux">${CANAUX.map(([k, n]) => `<span class="${c[k] ? 'oui' : 'non'}" title="${n}${c[k] ? '' : ' : désactivé'}">${n}</span>`).join('')}</span></td>
      <td><button class="bo-lien" type="button" data-modifier="${p.cle}">Modifier<span class="cache"> ${echap(p.nom)}</span></button></td></tr>`;
  }).join('');
}
function ouvrir(cle) {
  const p = PRODUITS.find((x) => x.cle === cle), c = canaux(p);
  panneau.innerHTML = `<header><h2 id="ed-titre">${echap(p.nom)}</h2><button class="fermer" type="button" data-fermer aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <form id="fiche" class="bo-fiche">
      <img class="bo-photo" src="assets/packs/${p.cle}.webp" alt="" width="600" height="750">
      <label class="champ">Nom<input name="nom" value="${echap(p.nom)}" required></label>
      <label class="champ">Fonction<input name="fonction" value="${echap(p.fonction)}"></label>
      <label class="champ">Pour qui<textarea name="pourQui" rows="2">${echap(p.pourQui)}</textarea></label>
      <label class="champ">Le geste<textarea name="geste" rows="3">${echap(p.geste)}</textarea></label>
      <fieldset class="bo-prix"><legend>Prix</legend>${p.contenances.map((ct, i) => `<label class="champ">${ct}<input name="prix${i}" type="number" step="0.1" min="0" value="${p.prix[i]}" inputmode="decimal"></label>`).join('')}</fieldset>
      <fieldset class="bo-cases"><legend>En vente sur</legend>${CANAUX.map(([k, n]) => `<label><input type="checkbox" name="canal-${k}"${c[k] ? ' checked' : ''}> ${n === 'Site' ? 'Le site' : n}</label>`).join('')}</fieldset>
      <details class="bo-inci"><summary>Ingrédients (liste de l'étiquette)</summary><p>${echap(p.inci)}</p><p class="bo-note">Ils viennent de la formule : on les modifie avec le laboratoire, pas ici.</p></details>
      <div class="bo-actions"><button class="bouton" type="submit">Enregistrer</button><a class="bo-lien" href="soin.html?c=${p.cle}" target="_blank" rel="noopener">Voir la fiche sur le site</a>
        ${BO.produits[p.cle] ? `<button class="bo-lien" type="button" id="origine">Revenir à la fiche d'origine</button>` : ''}</div>
    </form>`;
  tiroir.hidden = false; document.body.classList.add('bo-fige'); $('input[name="nom"]', panneau).focus();
  $('#fiche').addEventListener('submit', (e) => {
    e.preventDefault(); const f = new FormData(e.target), cn = Object.fromEntries(CANAUX.map(([k]) => [k, f.has('canal-' + k)]));
    const modif = { nom: f.get('nom').trim() || p.nom, fonction: f.get('fonction').trim(), pourQui: f.get('pourQui').trim(), geste: f.get('geste').trim(),
                    prix: p.contenances.map((_, i) => Math.max(0, Math.round(parseFloat(f.get('prix' + i)) * 100) / 100 || p.prix[i])), enLigne: cn.site, canaux: cn };
    BO.produits[p.cle] = modif; Object.assign(p, modif); enregistrer(); fermer(); lignesProduits($('#cherche')?.value || '');
    dire(`${p.nom} est à jour : site, caisses et catalogues des réseaux.`, [`soin.html?c=${p.cle}`, 'Voir la fiche']);
  });
  $('#origine')?.addEventListener('click', () => { delete BO.produits[p.cle]; enregistrer(); location.reload(); });
}
function fermer() { tiroir.hidden = true; document.body.classList.remove('bo-fige'); }

// ---------------------------------------------------------------- stocks d'une boutique
function lignesStock(id) {
  $('#stock-l').innerHTML = PRODUITS.map((p) => { const n = quantite(p.cle, id), e = n > 3 ? ['', 'En stock'] : n > 0 ? ['peu', 'Dernières pièces'] : ['non', 'Sur commande'];
    return `<tr><td><span class="bo-soin"><img src="assets/packs/${p.cle}.webp" alt="" width="40" height="50" loading="lazy"><b>${echap(p.nom)}</b></span></td><td>${nomGamme[p.gamme]}</td>
      <td><input class="bo-qte" type="number" min="0" max="999" value="${n}" data-cle="${p.cle}" aria-label="Quantité de ${echap(p.nom)}"></td><td><span class="etat ${e[0]}">${e[1]}</span></td></tr>`; }).join('');
}

// ---------------------------------------------------------------- navigation entre les vues
function afficher() {
  const v = VUES[location.hash.slice(1)] ? location.hash.slice(1) : 'tableau';
  main.innerHTML = VUES[v](); $$('.bo-nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.vue === v)); if (a11y.focus) main.focus();
  if (v === 'produits') { lignesProduits(); $('#cherche').addEventListener('input', (e) => lignesProduits(e.target.value)); }
  if (v === 'stocks') {
    const s = $('#boutique'); if (a11y.boutique != null) s.value = a11y.boutique; lignesStock(+s.value);
    s.addEventListener('change', () => lignesStock(+s.value));
    $('#stock-ok').addEventListener('click', () => { const id = +s.value;
      $$('.bo-qte').forEach((i) => { (BO.stocks[i.dataset.cle] ||= {})[id] = Math.max(0, parseInt(i.value, 10) || 0); });
      enregistrer(); location.hash = '#stocks'; dire(`Stocks de ${BOUTIQUES.find((b) => b.id === id).ville} enregistrés : le site affiche les nouvelles quantités.`); });
  }
  if (v === 'commandes') $$('[data-commande]').forEach((s) => s.addEventListener('change', () => { BO.statuts[s.dataset.commande] = s.value; enregistrer(); dire(`${s.dataset.commande} : ${s.value.toLowerCase()}.`); }));
  a11y.focus = true; a11y.boutique = null;
}
const a11y = { focus: false, boutique: null };
addEventListener('hashchange', () => { fermer(); afficher(); });
main.addEventListener('click', (e) => {
  const m = e.target.closest('[data-modifier]'); if (m) ouvrir(m.dataset.modifier);
  const b = e.target.closest('[data-boutique]'); if (b) a11y.boutique = +b.dataset.boutique;
});
tiroir.addEventListener('click', (e) => { if (e.target.closest('[data-fermer]')) fermer(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !tiroir.hidden) fermer(); });
afficher();
