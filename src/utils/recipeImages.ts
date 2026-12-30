import type { ImageSourcePropType } from 'react-native';

const FALLBACK_IMAGE = require('../../assets/images/fallback.png') as ImageSourcePropType;

const BUNDLED_IMAGES: Record<string, ImageSourcePropType> = {
  'pates-thon.png': require('../../assets/images/pates-thon.png') as ImageSourcePropType,
  'salade-lentilles.png': require('../../assets/images/salade-lentilles.png') as ImageSourcePropType,
  'veloute-carottes.png': require('../../assets/images/veloute-carottes.png') as ImageSourcePropType,
  'bruschetta.png': require('../../assets/images/bruschetta.png') as ImageSourcePropType,
  'oeufs-mimosa.png': require('../../assets/images/oeufs-mimosa.png') as ImageSourcePropType,
  'taboule.png': require('../../assets/images/taboule.png') as ImageSourcePropType,
  'riz-cantonais.png': require('../../assets/images/riz-cantonais.png') as ImageSourcePropType,
  'dahl-lentilles.png': require('../../assets/images/dahl-lentilles.png') as ImageSourcePropType,
  'omelette-champignons.png': require('../../assets/images/omelette-champignons.png') as ImageSourcePropType,
  'chili-sin-carne.png': require('../../assets/images/chili-sin-carne.png') as ImageSourcePropType,
  'gratin-pates.png': require('../../assets/images/gratin-pates.png') as ImageSourcePropType,
  'mug-cake.png': require('../../assets/images/mug-cake.png') as ImageSourcePropType,
  'crepes.png': require('../../assets/images/crepes.png') as ImageSourcePropType,
  'crumble-pommes.png': require('../../assets/images/crumble-pommes.png') as ImageSourcePropType,
  'mousse-chocolat.png': require('../../assets/images/mousse-chocolat.png') as ImageSourcePropType,
  'banana-bread.png': require('../../assets/images/banana-bread.png') as ImageSourcePropType,
  'porridge.png': require('../../assets/images/porridge.png') as ImageSourcePropType,
  'pancakes.png': require('../../assets/images/pancakes.png') as ImageSourcePropType,
  'avocado-toast.png': require('../../assets/images/avocado-toast.png') as ImageSourcePropType,
  'granola.png': require('../../assets/images/granola.png') as ImageSourcePropType,
  'pain-perdu.png': require('../../assets/images/pain-perdu.png') as ImageSourcePropType,
  'houmous.png': require('../../assets/images/houmous.png') as ImageSourcePropType,
  'energy-balls.png': require('../../assets/images/energy-balls.png') as ImageSourcePropType,
  'quesadillas.png': require('../../assets/images/quesadillas.png') as ImageSourcePropType,
  'pois-chiches-rotis.png': require('../../assets/images/pois-chiches-rotis.png') as ImageSourcePropType,
  'smoothie-fruits-rouges.png': require('../../assets/images/smoothie-fruits-rouges.png') as ImageSourcePropType,
  'chocolat-chaud.png': require('../../assets/images/chocolat-chaud.png') as ImageSourcePropType,
  'citronnade-menthe.png': require('../../assets/images/citronnade-menthe.png') as ImageSourcePropType,
  'cafe-glace.png': require('../../assets/images/cafe-glace.png') as ImageSourcePropType,
  'lassi-mangue.png': require('../../assets/images/lassi-mangue.png') as ImageSourcePropType,
};

export function resolveRecipeImageSource(image: string): ImageSourcePropType {
  if (image.startsWith('file://') || image.startsWith('/')) {
    return { uri: image.startsWith('file://') ? image : `file://${image}` };
  }
  return BUNDLED_IMAGES[image] ?? FALLBACK_IMAGE;
}
