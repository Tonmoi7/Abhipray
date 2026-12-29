import { localImages } from '../lib/images'

const mugaImage = localImages.mugaMekhela
const mugaSareeImage = localImages.mugaSaree
const patMekhelaImage = localImages.patMekhela
const weddingImage = localImages.weddingMekhela
const eriImage = localImages.eriCollection
const kurtiImage = localImages.kurti
const blouseImage = localImages.blouse
const accessoryImage = localImages.accessory
const patSareeImage = localImages.patSaree

export const categories = [
  { slug: 'mekhela', name: 'Mekhela Sador', description: 'Traditional two-piece drapes', image: localImages.mekhelaSador },
  { slug: 'sarees', name: 'Assamese Silk Sarees', description: 'Handwoven heirloom weaves', image: localImages.assameseSilkSarees },
  { slug: 'pat', name: 'Pat Silk Collection', description: 'Lustrous ivory mulberry silk', image: localImages.patCollection },
  { slug: 'muga', name: 'Muga Silk Collection', description: "Assam's GI-tagged golden silk", image: localImages.mugaCollection },
  { slug: 'eri', name: 'Eri Silk Collection', description: 'Warm, breathable Ahimsa silk', image: localImages.eriSilk },
  { slug: 'blouses', name: 'Traditional Blouses', description: 'Tailored silk & motif borders', image: localImages.blouse },
  { slug: 'kurtis', name: 'Ethnic Kurtis', description: 'Contemporary Assamese everyday wear', image: localImages.kurti },
  { slug: 'accessories', name: 'Traditional Accessories', description: 'Jonbiri, Dholbiri & woven stoles', image: localImages.accessory },
]

export const products = [
  { id: 'muga-mekhela-1042', slug: 'traditional-muga-mekhela-sador', name: 'Traditional Muga Mekhela Sador', category: 'mekhela', fabric: 'Muga', descriptionShort: 'Pure Sualkuchi Muga Silk', description: 'Handwoven in Sualkuchi from 100% pure golden Muga silk, this heirloom Mekhela Sador features traditional Assamese kinkhwap and japi motifs along a deep maroon border. Includes matching 0.9m unstitched blouse fabric.', price: 28500, compareAt: 32000, image: mugaImage, gallery: [mugaImage, patSareeImage, localImages.weaver], colorOptions: ['Natural Muga Gold & Deep Maroon', 'Deep Maroon & Antique Gold', 'Assamese Red & Muga'], variants: ['Unstitched', 'Stitched (S/M)', 'Stitched (L/XL)'], stock: 7, sku: 'ABH-MUG-1042', origin: 'Sualkuchi, Assam', weave: '100% Pure Muga Silk', length: '2.4m / 2.8m', care: 'Dry Clean Only', featured: true, isNew: false, colors: ['Gold', 'Maroon'], rating: 4.9, reviewCount: 28 },
  { id: 'muga-saree', slug: 'golden-muga-silk-saree', name: 'Golden Muga Silk Saree', category: 'sarees', fabric: 'Muga', descriptionShort: 'Floral Kinkhwap Weave', price: 32000, image: mugaSareeImage, gallery: [mugaSareeImage, mugaImage], colorOptions: ['Pure Muga Gold', 'Assamese Red'], variants: ['Free Size'], stock: 4, colors: ['Gold', 'Red'], featured: true, isNew: false },
  { id: 'pat-mekhela', slug: 'red-white-pat-silk-mekhela-sador', name: 'Red & White Pat Silk Mekhela Sador', category: 'mekhela', fabric: 'Pat', descriptionShort: 'Mulberry Pat · Gamusa Border', price: 16800, image: patMekhelaImage, gallery: [patMekhelaImage, patSareeImage], colorOptions: ['Ivory White & Traditional Assamese Red'], variants: ['Unstitched', 'Stitched (S/M)', 'Stitched (L/XL)'], stock: 9, colors: ['Red', 'Ivory'], featured: true, isNew: true },
  { id: 'wedding-mekhela', slug: 'assamese-wedding-mekhela-sador', name: 'Assamese Wedding Mekhela Sador', category: 'mekhela', fabric: 'Pat', descriptionShort: 'Bridal Ivory Pat & Zari', price: 42000, image: weddingImage, gallery: [weddingImage, patMekhelaImage], colorOptions: ['Bridal Ivory', 'Muted Gold Zari', 'Deep Maroon'], variants: ['Unstitched', 'Stitched (S/M)', 'Stitched (L/XL)'], stock: 2, colors: ['Ivory', 'Gold', 'Maroon'], featured: true, isNew: false },
  { id: 'eri-collection', slug: 'eri-silk-ethnic-collection', name: 'Eri Silk Ethnic Collection', category: 'eri', fabric: 'Eri', descriptionShort: 'Ahimsa Eri Tunic & Stole', price: 9400, image: eriImage, gallery: [eriImage, mugaImage], colorOptions: ['Undyed Eri Cream', 'Deep Maroon Trim'], variants: ['S', 'M', 'L', 'XL'], stock: 12, colors: ['Ivory', 'Maroon'], featured: true, isNew: false },
  { id: 'bihu-kurti', slug: 'bihu-motif-handloom-kurti', name: 'Bihu Motif Handloom Kurti', category: 'kurtis', fabric: 'Cotton', descriptionShort: 'Handspun Cotton · Red Trim', price: 4200, image: kurtiImage, gallery: [kurtiImage, blouseImage], colorOptions: ['Ivory & Red'], variants: ['S', 'M', 'L', 'XL'], stock: 15, colors: ['Ivory', 'Red'], featured: false, isNew: true },
  { id: 'pat-blouse', slug: 'maroon-zari-pat-silk-blouse', name: 'Maroon Zari Pat Silk Blouse', category: 'blouses', fabric: 'Pat', descriptionShort: 'Tailored · Gold Border', price: 3850, image: blouseImage, gallery: [blouseImage, patMekhelaImage], colorOptions: ['Deep Maroon', 'Assamese Red'], variants: ['S', 'M', 'L', 'XL'], stock: 8, colors: ['Maroon', 'Red'], featured: false, isNew: true },
  { id: 'jonbiri-set', slug: 'jonbiri-crescent-pendant-set', name: 'Jonbiri Crescent Pendant Set', category: 'accessories', fabric: 'Metal & handwork', descriptionShort: 'Traditional Assamese Jewellery', price: 5600, image: accessoryImage, gallery: [accessoryImage], colorOptions: ['Antique Gold'], variants: ['One Size'], stock: 6, colors: ['Gold'], featured: false, isNew: true },
  { id: 'pat-saree', slug: 'sualkuchi-heritage-pat-saree', name: 'Sualkuchi Heritage Pat Saree', category: 'sarees', fabric: 'Pat', descriptionShort: 'Pure Mulberry Pat Silk', price: 21200, image: patSareeImage, gallery: [patSareeImage, patMekhelaImage], colorOptions: ['Ivory Pat', 'Assamese Red'], variants: ['Free Size'], stock: 5, colors: ['Ivory', 'Red'], featured: true, isNew: false },
]

export const couponDefaults = [
  { code: 'ASSAM15', discount_percent: 15, minimum_amount: 12000, category_slugs: ['mekhela', 'sarees'], first_order_only: false, starts_at: '2026-12-01T00:00:00+05:30', expires_at: '2026-12-31T23:59:59+05:30', label: '15% Off Festive Handloom Orders' },
  { code: 'MUGA10', discount_percent: 10, minimum_amount: 0, category_slugs: [], first_order_only: true, starts_at: '2026-12-01T00:00:00+05:30', expires_at: '2027-01-31T23:59:59+05:30', label: '10% Off Your First ABHIPRAY Purchase' },
]

export function getProduct(slug) {
  return products.find((product) => product.slug === slug)
}
