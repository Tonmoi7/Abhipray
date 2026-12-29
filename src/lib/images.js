const imagePath = (filename) =>
  `${import.meta.env.BASE_URL}images/${filename}`

export const localImages = {
  hero: imagePath('hero-mekhela.jpg'),
  mugaMekhela: imagePath('Traditional Muga Mekhela Sador.png'),
  mugaSaree: imagePath('Golden Muga Silk Saree.png'),
  patMekhela: imagePath('Red & White Pat Silk Mekhela Sador.png'),
  weddingMekhela: imagePath('Assamese Wedding Mekhela Sador.png'),
  eriCollection: imagePath('Eri Silk Ethnic Collection.png'),
  eriSilk: imagePath('Eri Silk Collection.png'),
  kurti: imagePath('Ethnic Kurtis.png'),
  blouse: imagePath('Traditional Blouses.png'),
  accessory: imagePath('Traditional Accessories.png'),
  patCollection: imagePath('Pat Silk Collection.png'),
  patSaree: imagePath('Sualkuchi Kinkhwap Pat Sador.png'),
  mugaCollection: imagePath('Muga Silk Collection.png'),
  assameseSilkSarees: imagePath('Assamese Silk Sarees.png'),
  mekhelaSador: imagePath('Mekhela Sador.png'),
  weaver: imagePath('Assamese master waver at a traditional handloom.png'),
  explore: imagePath('Background Explore section.png'),
}

export function localImageForProduct({
  slug = '',
  category = '',
  fabric = '',
} = {}) {
  const text = `${slug} ${category} ${fabric}`.toLowerCase()

  if (text.includes('wedding')) return localImages.weddingMekhela
  if (text.includes('muga') && text.includes('saree')) {
    return localImages.mugaSaree
  }
  if (text.includes('red-white') || text.includes('pat-mekhela')) {
    return localImages.patMekhela
  }
  if (text.includes('eri')) return localImages.eriCollection
  if (text.includes('kurti') || text.includes('bihu')) return localImages.kurti
  if (text.includes('blouse')) return localImages.blouse
  if (text.includes('accessor')) return localImages.accessory
  if (text.includes('pat') && text.includes('saree')) {
    return localImages.patSaree
  }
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
