export const localImages = {
  hero: '/images/hero-mekhela.jpg',
  mugaMekhela: '/images/Traditional Muga Mekhela Sador.png',
  mugaSaree: '/images/Golden Muga Silk Saree.png',
  patMekhela: '/images/Red & White Pat Silk Mekhela Sador.png',
  weddingMekhela: '/images/Assamese Wedding Mekhela Sador.png',
  eriCollection: '/images/Eri Silk Ethnic Collection.png',
  eriSilk: '/images/Eri Silk Collection.png',
  kurti: '/images/Ethnic Kurtis.png',
  blouse: '/images/Traditional Blouses.png',
  accessory: '/images/Traditional Accessories.png',
  patCollection: '/images/Pat Silk Collection.png',
  patSaree: '/images/Sualkuchi Kinkhwap Pat Sador.png',
  mugaCollection: '/images/Muga Silk Collection.png',
  assameseSilkSarees: '/images/Assamese Silk Sarees.png',
  mekhelaSador: '/images/Mekhela Sador.png',
  weaver: '/images/Assamese master waver at a traditional handloom.png',
  explore: '/images/Background Explore section.png',
}

export function localImageForProduct({ slug = '', category = '', fabric = '' } = {}) {
  const text = `${slug} ${category} ${fabric}`.toLowerCase()
  if (text.includes('wedding')) return localImages.weddingMekhela
  if (text.includes('muga') && (text.includes('saree') || text.includes('silk-saree'))) return localImages.mugaSaree
  if (text.includes('red-white') || text.includes('pat-mekhela')) return localImages.patMekhela
  if (text.includes('eri')) return localImages.eriCollection
  if (text.includes('kurti') || text.includes('bihu')) return localImages.kurti
  if (text.includes('blouse') || text.includes('pat-blouse')) return localImages.blouse
  if (text.includes('jonbiri') || text.includes('accessor')) return localImages.accessory
  if (text.includes('pat') && text.includes('saree')) return localImages.patSaree
  if (text.includes('muga')) return localImages.mugaMekhela
  if (text.includes('mekhela')) return localImages.mekhelaSador
  return localImages.hero
}

export function localImageForCategory(slug = '') {
  const map = {
    mekhela: localImages.mekhelaSador,
    sarees: localImages.assameseSilkSarees,
    pat: localImages.patCollection,
    muga: localImages.mugaCollection,
    eri: localImages.eriSilk,
    blouses: localImages.blouse,
    kurtis: localImages.kurti,
    accessories: localImages.accessory,
  }
  return map[slug] ?? localImages.hero
}
