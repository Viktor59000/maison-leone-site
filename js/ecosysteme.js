// Maison Léone — l'écosystème digital cible retenu par l'agence : Shopify (boutique et commandes), Quable (catalogue et médias),
// Odoo (stocks et gestion), HubSpot (relation client), les caisses des 50 boutiques. Un seul dessin, repris par les coulisses et la présentation.
// Tarifs publics relevés en décembre 2026 (sites des éditeurs et comparatifs), à revérifier avant signature.
const B = (x, y, l, h, titre, role, sous, tag, { fonce = false, payant = false } = {}) => `
  <g class="eco-b${fonce ? ' fonce' : ''}">
    <rect x="${x}" y="${y}" width="${l}" height="${h}" rx="18"/>
    <text class="t" x="${x + 24}" y="${y + 42}">${titre}</text>
    ${role ? `<text class="r" x="${x + 24}" y="${y + 66}">${role}</text>` : ''}
    ${sous.map((s, i) => `<text class="s" x="${x + 24}" y="${y + (role ? 94 : 72) + i * 24}">${s}</text>`).join('')}
    ${tag ? `<g class="tag${payant ? ' payant' : ''}"><rect x="${x + 24}" y="${y + h - 40}" width="${tag.length * 8.4 + 26}" height="26" rx="13"/><text x="${x + 37}" y="${y + h - 22}">${tag}</text></g>` : ''}
  </g>`;
const F = (x1, y1, x2, y2, label, { double = false, lx, ly } = {}) => {
  const mx = (x1 + x2) / 2, d = `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  return `<path class="eco-f" d="${d}" marker-end="url(#pointe)"${double ? ' marker-start="url(#pointe-d)"' : ''}/>
    ${label ? `<text class="eco-l" x="${lx ?? mx}" y="${ly ?? (y1 + y2) / 2 - 8}" text-anchor="middle">${label}</text>` : ''}`;
};

export const ECOSYSTEME = `<svg class="eco" viewBox="0 0 1600 900" role="img" aria-labelledby="eco-titre eco-desc" xmlns="http://www.w3.org/2000/svg">
  <title id="eco-titre">L'écosystème digital de Maison Léone</title>
  <desc id="eco-desc">Les responsables de gamme saisissent et valident les fiches dans Quable, qui les publie vers Shopify avec leurs médias. Odoo tient les stocks de l'entrepôt et des 50 boutiques et les échange avec Shopify contre les commandes. Shopify alimente le site, les caisses des boutiques et les catalogues des réseaux, et transmet clientes et commandes à HubSpot, qui gère la lettre et les campagnes.</desc>
  <defs>
    <marker id="pointe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="eco-p"/></marker>
    <marker id="pointe-d" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M10 0 L0 5 L10 10 z" class="eco-p"/></marker>
  </defs>
  <path class="eco-f" d="M230 200 L230 262" marker-end="url(#pointe)"/><text class="eco-l" x="244" y="238">saisie, validation</text>
  ${F(400, 360, 620, 400, 'fiches publiées · médias', { lx: 508, ly: 358 })}
  ${F(400, 650, 620, 520, 'stocks', { double: true, lx: 500, ly: 600 })}
  <text class="eco-l" x="500" y="622" text-anchor="middle">commandes</text>
  ${F(980, 390, 1180, 160, 'catalogue · paniers', { double: true, lx: 1080, ly: 252 })}
  ${F(980, 425, 1180, 330, 'ventes en caisse', { double: true, lx: 1080, ly: 360 })}
  ${F(980, 460, 1180, 495, 'catalogue produits', { lx: 1080, ly: 470 })}
  ${F(980, 520, 1180, 700, 'clientes · commandes', { lx: 1080, ly: 598 })}
  ${B(60, 80, 340, 120, 'Responsables de gamme', '', ['saisissent une fois, à la place d\'Excel'], '')}
  ${B(60, 265, 340, 200, 'Quable', 'PIM / DAM · catalogue', ['fiches, ingrédients, traductions', 'photos, étiquettes, 3D', 'validation avant publication'], 'Sur devis', { payant: true })}
  ${B(60, 540, 340, 230, 'Odoo', 'ERP · stocks et gestion', ['entrepôt et 50 boutiques', 'réassort, achats', 'fournisseurs, comptabilité'], 'Gratuit pour 1 app, puis payant', { payant: true })}
  ${B(620, 290, 360, 300, 'Shopify', 'CMS / OMS · boutique', ['le site et son panier', 'commandes, paiement', 'retrait et réservation', 'catalogues des réseaux'], '27 €/mois (annuel) · essai gratuit', { fonce: true })}
  ${B(1180, 85, 360, 150, 'Le site Maison Léone', '', ['thème sur mesure, en 3D'], 'Inclus dans Shopify')}
  ${B(1180, 255, 360, 150, 'Les 50 boutiques', '', ['Shopify POS, même catalogue'], 'POS Lite inclus · Pro 79 €/boutique', { payant: true })}
  ${B(1180, 425, 360, 150, 'Réseaux et Google', '', ['Instagram, Facebook, Pinterest'], 'Gratuit')}
  ${B(1180, 615, 360, 200, 'HubSpot', 'CRM · relation client', ['fiches clientes, segments', 'lettre, panier oublié'], 'CRM gratuit · marketing payant', { payant: true })}
</svg>`;

// la même chose en mots, pour qui ne voit pas le dessin
export const FLUX = [
  ['Responsables de gamme → Quable', 'Chaque fiche est saisie une fois, dans Quable : textes, ingrédients, précautions, photos. Une fiche n\'est publiée qu\'une fois validée. Les fichiers Excel par gamme disparaissent.'],
  ['Quable → Shopify', 'Les fiches validées et leurs médias partent vers Shopify par le connecteur de Quable : le site et les caisses affichent la même fiche.'],
  ['Odoo ↔ Shopify', 'Odoo tient le stock de l\'entrepôt et des 50 boutiques et le transmet à Shopify ; Shopify lui renvoie les commandes en ligne et les ventes en caisse. Le connecteur reste à choisir.'],
  ['Shopify ↔ site et boutiques', 'Le site et les caisses Shopify POS vendent le même catalogue : retrait en boutique, réservation pour essayer, commande d\'un soin absent du rayon.'],
  ['Shopify → réseaux et Google', 'Le catalogue part vers Instagram, Facebook, Pinterest et Google : une photo publiée devient achetable.'],
  ['Shopify → HubSpot', 'Les clientes, leurs commandes et leurs paniers alimentent HubSpot, qui envoie la lettre mensuelle, le rappel de panier oublié et l\'alerte « votre soin est de retour ».'],
];
