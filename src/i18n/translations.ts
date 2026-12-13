import type { LanguageCode } from '../domain/types';

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  heroMessage: string;
  heroSub: string;
  ctaOrientation: string;
  ctaEmergency: string;
  navHome: string;
  navResources: string;
  navDirectory: string;
  navEmergency: string;
  navMobilize: string;
  navBackoffice: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  fr: {
    brandName: 'Renaître',
    tagline: 'Këru Soutura · Le lieu sûr pour se relever',
    heroMessage: 'Vous n’êtes pas seul(e).',
    heroSub:
      "L'Association Renaître (Këru Soutura) informe, sensibilise et oriente en toute confidentialité les personnes confrontées aux violences au Sénégal vers les structures compétentes.",
    ctaOrientation: "Demander une orientation",
    ctaEmergency: 'Urgences Sénégal',
    navHome: 'Accueil',
    navResources: 'Ressources',
    navDirectory: 'Annuaire',
    navEmergency: 'Urgences',
    navMobilize: 'Agir',
    navBackoffice: 'Espace membres',
  },
  wo: {
    brandName: 'Renaître',
    tagline: 'Këru Soutura · Kër gu wóor ngir jóge ci jafe-jafe',
    heroMessage: 'Neekuloo sa benn bopp.',
    heroSub:
      'Mbootaayu Renaître (Këru Soutura) dafay xamal, yeete te jublu ci sutura ñi jànkoonteek fitna ci Senegaal jëm ci barab yi mu jaar.',
    ctaOrientation: 'Laaj ndimbal ci sutura',
    ctaEmergency: 'Ndimbal bu gaaw (Senegaal)',
    navHome: 'Dalal',
    navResources: 'Xam-xam',
    navDirectory: 'Barab yi',
    navEmergency: 'Gaaw',
    navMobilize: 'Jàppale',
    navBackoffice: 'Këru mbootaay',
  },
  en: {
    brandName: 'Renaître',
    tagline: 'Këru Soutura · A safe place to rise again',
    heroMessage: 'You are not alone.',
    heroSub:
      'Association Renaître (Këru Soutura) informs, raises awareness, and confidentially guides people facing violence in Senegal toward qualified support structures.',
    ctaOrientation: 'Request guidance',
    ctaEmergency: 'Senegal Emergencies',
    navHome: 'Home',
    navResources: 'Resources',
    navDirectory: 'Directory',
    navEmergency: 'Emergencies',
    navMobilize: 'Get involved',
    navBackoffice: 'Member portal',
  },
};
