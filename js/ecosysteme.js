// Maison Léone — l'écosystème digital cible : qui saisit quoi, où va chaque donnée. Un seul dessin, repris par les coulisses du site et par la présentation.
// Tarifs publics relevés en décembre 2026 (sites des éditeurs et comparatifs), à revérifier avant signature.
const B = (x, y, l, h, titre, sous, tag, { fonce = false, tagFonce = false } = {}) => `
  <g class="eco-b${fonce ? ' fonce' : ''}">
    <rect x="${x}" y="${y}" width="${l}" height="${h}" rx="18"/>
    <text class="t" x="${x + 24}" y="${y + 44}">${titre}</text>
    ${sous.map((s, i) => `<text class="s" x="${x + 24}" y="${y + 74 + i * 24}">${s}</text>`).join('')}
    ${tag ? `<g class="tag${tagFonce ? ' payant' : ''}"><rect x="${x + 24}" y="${y + h - 40}" width="${tag.length * 8.6 + 26}" height="26" rx="13"/><text x="${x + 37}" y="${y + h - 22}">${tag}</text></g>` : ''}
  </g>`;
// une flèche : un trait courbe, une pointe, une étiquette posée dessus
const F = (x1, y1, x2, y2, label, { double = false, lx, ly } = {}) => {
  const mx = (x1 + x2) / 2, d = `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  const tx = lx ?? mx, ty = ly ?? (y1 + y2) / 2 - 8;
  return `<path class="eco-f" d="${d}" marker-end="url(#pointe)"${double ? ' marker-start="url(#pointe-d)"' : ''}/>
    ${label ? `<text class="eco-l" x="${tx}" y="${ty}" text-anchor="middle">${label}</text>` : ''}`;
};
const V = (x, y1, y2, label) => `<path class="eco-f" d="M${x} ${y1} L${x} ${y2}" marker-end="url(#pointe)" marker-start="url(#pointe-d)"/><text class="eco-l" x="${x + 12}" y="${(y1 + y2) / 2 + 5}">${label}</text>`;

export const ECOSYSTEME = `<svg class="eco" viewBox="0 0 1600 900" role="img" aria-labelledby="eco-titre eco-desc" xmlns="http://www.w3.org/2000/svg">
  <title id="eco-titre">L'écosystème digital de Maison Léone</title>
  <desc id="eco-desc">Shopify est la source unique : les responsables de gamme y saisissent chaque fiche une fois, le studio y dépose les photos. Shopify alimente le site, les caisses des cinquante boutiques, les catalogues Instagram, Pinterest et Google, l'outil d'e-mails et la mesure d'audience. Les commandes en ligne et les ventes en caisse remontent dans Shopify.</desc>
  <defs>
    <marker id="pointe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0 L10 5 L0 10 z" class="eco-p"/></marker>
    <marker id="pointe-d" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M10 0 L0 5 L10 10 z" class="eco-p"/></marker>
  </defs>
  ${F(400, 285, 620, 400, 'fiches produits', { lx: 505, ly: 318 })}
  ${F(400, 545, 620, 500, 'photos et vues 3D', { lx: 508, ly: 506 })}
  ${F(980, 400, 1180, 165, 'fiches · prix · stocks', { double: true, lx: 1075, ly: 255 })}
  ${F(980, 425, 1180, 330, 'stocks · ventes en caisse', { double: true, lx: 1090, ly: 362 })}
  ${F(980, 455, 1180, 495, '', {})}
  ${F(980, 480, 1180, 660, '', {})}
  ${F(980, 505, 1180, 825, '', {})}
  <text class="eco-l" x="1080" y="604" text-anchor="middle">catalogue produits</text>
  ${V(690, 580, 690, 'clients · paniers')}
  ${V(910, 580, 690, 'ventes · visites')}
  ${B(60, 200, 340, 170, 'Les responsables de gamme', ['saisissent chaque fiche', 'une seule fois'], 'Fin des fichiers Excel')}
  ${B(60, 460, 340, 170, 'Le studio photo 3D', ['flacons modélisés : site,', 'vignettes, réseaux'], 'Blender · gratuit')}
  ${B(620, 300, 360, 280, 'Shopify', ['la fiche unique de chaque soin', 'catalogue · prix · stocks', 'commandes · clients', 'retrait et réservation'], '27 €/mois (annuel) · essai gratuit', { fonce: true })}
  ${B(1180, 90, 360, 150, 'Le site Maison Léone', ['thème sur mesure, en 3D'], 'Inclus dans Shopify')}
  ${B(1180, 255, 360, 150, 'Les 50 boutiques', ['Shopify POS : même stock'], 'POS Lite inclus · Pro 79 €/boutique', { tagFonce: true })}
  ${B(1180, 420, 360, 150, 'Instagram et Facebook', ['catalogue Meta, boutique'], 'Gratuit')}
  ${B(1180, 585, 360, 150, 'Pinterest', ['catalogue, épingles produits'], 'Gratuit')}
  ${B(1180, 750, 360, 150, 'Google', ['Merchant Center, fiches gratuites'], 'Gratuit')}
  ${B(520, 690, 300, 150, 'Klaviyo', ['lettre, panier oublié'], "Gratuit jusqu'à 250 contacts")}
  ${B(840, 690, 300, 150, 'Google Analytics 4', ['ce qui se vend, où'], 'Gratuit')}
</svg>`;

// la même chose en mots, pour qui ne voit pas le dessin
export const FLUX = [
  ['Responsables de gamme → Shopify', 'Chaque fiche (nom, textes, ingrédients, prix, contenances) est saisie une fois, dans Shopify. Les fichiers Excel par gamme disparaissent.'],
  ['Studio 3D → Shopify', 'Les flacons modélisés dans Blender donnent les vues 3D du site, les vignettes du catalogue et les visuels des réseaux.'],
  ['Shopify ↔ site', 'Le site lit fiches, prix et stocks ; il renvoie les commandes, les retraits et les réservations.'],
  ['Shopify ↔ 50 boutiques', 'Les caisses Shopify POS partagent le même stock : le site sait ce qui reste dans chaque boutique, la boutique voit les réservations.'],
  ['Shopify → Instagram, Facebook, Pinterest, Google', 'Le catalogue part automatiquement vers chaque réseau : une photo publiée devient achetable.'],
  ['Shopify ↔ Klaviyo', 'Les clientes et leurs paniers alimentent la lettre mensuelle et le rappel de panier oublié.'],
  ['Shopify → Google Analytics 4', 'Ventes et visites mesurées : quel soin, quel canal, quelle boutique.'],
];
