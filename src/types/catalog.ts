export type Franchise =
  | 'Tokyo Ghoul'
  | 'Evangelion'
  | 'Classroom of the Elite'
  | 'Kimetsu no Yaiba'
  | 'Jujutsu Kaisen'
  | 'Genshin Impact';

export type ProductCategory =
  | 'Funko Pop!'
  | 'Figuras'
  | 'Kits Armables'
  | 'Armas Réplica'
  | 'Llaveros'
  | 'Ropa'
  | 'Pósters';

export type CityName = 'Barcelona' | 'Madrid' | 'Valencia' | 'Sevilla';

export type GachaRarity = 3 | 4 | 5;

export interface OnlineOffer {
  id: string;
  storeName: string;
  storeDomain: string;
  price: number;
  shipping: number;
  deliveryTime: string;
  inStock: boolean;
  stockNote: string;
  rating: number;
  condition: 'Nuevo precintado' | 'Edición coleccionista';
}

export interface PhysicalStoreOffer {
  id: string;
  storeName: string;
  city: CityName;
  district: string;
  address: string;
  metro: string;
  hours: string;
  price: number;
  stockUnits: number;
  pickupReady: string;
  distanceKm: number;
  mapCoords: { x: number; y: number };
}

export interface CatalogItem {
  id: string;
  name: string;
  franchise: Franchise;
  category: ProductCategory;
  manufacturer: string;
  scaleOrSize: string;
  releaseYear: number;
  rarity: GachaRarity;
  imageUrl?: string;
  artworkVariant:
    | 'funko-kaneki'
    | 'eva-kit'
    | 'katana-nichirin'
    | 'gojo-figure'
    | 'genshin-vision'
    | 'ayanokoji-figure'
    | 'funko-nezuko'
    | 'eva-lance'
    | 'tokyo-ghoul-hoodie'
    | 'jjk-sukuna-keychain'
    | 'cote-poster'
    | 'kimetsu-haori'
    | 'eva-asuka-kit'
    | 'genshin-raiden-figure'
    | 'tokyo-ghoul-quinque'
    | 'jjk-toji-weapon'
    | 'kimetsu-poster'
    | 'genshin-hoodie';
  accentHex: string;
  description: string;
  specs: { label: string; value: string }[];
  onlineOffers: OnlineOffer[];
  physicalOffers: PhysicalStoreOffer[];
}

export interface CollectionEntry {
  uid: string;
  itemId: string;
  source: 'comparador' | 'gacha' | 'ruleta';
  addedAt: string;
}

export interface RouletteHistoryEntry {
  uid: string;
  itemId: string;
  spunAt: string;
  lowestPrice: number;
}
