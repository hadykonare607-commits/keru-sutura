import type {
  AssociationMember,
  AssociationProject,
  DirectoryStructure,
  FinancialEntry,
  MeetingRecord,
  ObservatorySurvey,
  OperationalPole,
  PartnershipRecord,
  PublicEvent,
  ResourceArticle,
} from '../domain/types';

export const VIOLENCE_FORMS = [
  {
    id: 'psychologique',
    title: 'Violences psychologiques et verbales',
    description:
      "Humiliations répétées, menaces, isolement familial ou amical, chantage affectif, dénigrement constant qui portent atteinte à l'estime de soi.",
  },
  {
    id: 'physique',
    title: 'Violences physiques',
    description:
      'Toute atteinte à l’intégrité corporelle (coups, bousculades, séquestration, privation de soins) quelle que soit sa fréquence ou son contexte.',
  },
  {
    id: 'economique',
    title: 'Violences économiques',
    description:
      "Contrôle abusif ou confiscation des ressources financières, interdiction de travailler ou d'étudier, privation des moyens essentiels de subsistance.",
  },
  {
    id: 'numerique',
    title: 'Violences numériques et harcèlement',
    description:
      'Cyberharcèlement, diffusion non consentie de contenus privés, surveillance intrusive ou menaces via les réseaux sociaux et messageries.',
  },
  {
    id: 'sexuelle',
    title: 'Violences sexuelles',
    description:
      'Tout acte ou propos à caractère sexuel imposé sans consentement libre et éclairé, y compris au sein du couple, au travail ou dans l’espace public.',
  },
  {
    id: 'institutionnelle',
    title: 'Violences morales et vulnérabilités sociales',
    description:
      "Situations d'exclusion, de rejet communautaire ou de stigmatisation empêchant l'accès effectif aux droits fondamentaux et à la protection.",
  },
];

export const INITIAL_POLES: OperationalPole[] = [
  {
    id: 'pole-accompagnement',
    code: 'pole-accompagnement',
    name: 'Pôle Accompagnement et Orientation',
    description:
      "Accueil bienveillant, écoute première et orientation confidentielle vers les structures sociales, médicales et juridiques compétentes. Placé sous la supervision du Bureau exécutif.",
    leadName: 'Mariama Ndiaye',
    missions: [
      "Assurer la réception sécurisée des demandes d'orientation",
      'Tenir à jour le protocole de confidentialité et de redirection',
      'Maintenir le lien avec les structures d’accueil vérifiées',
    ],
    objectives: [
      'Traiter chaque demande dans un délai maximal de 48 heures ouvrées',
      'Garantir la minimisation stricte des données collectées',
    ],
    programSummary:
      'Permanence hebdomadaire d’écoute et mise à jour trimestrielle du circuit de référencement Dakar / Régions.',
    achievementsLog: 'Protocole de traitement confidentiel adopté en Bureau exécutif.',
  },
  {
    id: 'pole-prevention',
    code: 'pole-prevention',
    name: 'Pôle Prévention et Sensibilisation',
    description:
      'Conception de campagnes éducatives, ateliers communautaires et causeries sur les droits humains et la prévention des violences.',
    leadName: 'Ousmane Diallo',
    missions: [
      'Organiser des causeries éducatives dans les quartiers et établissements',
      'Produire des fiches pédagogiques accessibles en français et wolof',
    ],
    objectives: [
      'Déployer 6 ateliers de sensibilisation communautaire sur le semestre',
      'Diffuser les guides pratiques sur les droits fondamentaux',
    ],
    programSummary: 'Cycle de dialogues communautaires « Këru Soutura dans la cité ».',
    achievementsLog: 'Charte de communication respectueuse et non-culpabilisante validée.',
  },
  {
    id: 'pole-partenariats',
    code: 'pole-partenariats',
    name: 'Pôle Partenariats et Relations Institutionnelles',
    description:
      'Développement des conventions avec les institutions publiques, ONG spécialisées, barreaux et acteurs de la solidarité au Sénégal.',
    leadName: 'Aïssatou Ba',
    missions: [
      'Identifier les structures sociales, médicales et juridiques fiables',
      'Préparer les projets de conventions validés par le Bureau exécutif',
    ],
    objectives: [
      'Vérifier semestriellement les coordonnées de l’annuaire national',
      'Formaliser les protocoles d’orientation inter-structures',
    ],
    programSummary: 'Cartographie active des acteurs de protection à Dakar, Thiès et Saint-Louis.',
    achievementsLog: 'Référentiel initial des structures d’urgence et d’écoute consolidé.',
  },
  {
    id: 'pole-communication',
    code: 'pole-communication',
    name: 'Pôle Communication et Mobilisation Communautaire',
    description:
      'Animation du site public, mobilisation des bénévoles et diffusion de messages d’information clairs, sobres et dignes.',
    leadName: 'Cheikh Tidiane Fall',
    missions: [
      'Publier les actualités et ressources validées sur le portail public',
      'Coordonner l’accueil et l’intégration des nouveaux bénévoles',
    ],
    objectives: [
      'Assurer une présence informative accessible et multilingue',
      'Organiser les journées d’intégration des bénévoles',
    ],
    programSummary: 'Déploiement de la ligne éditoriale « Dignité & Espoir ».',
    achievementsLog: 'Charte graphique et identité visuelle institutionnelle déployées.',
  },
  {
    id: 'pole-projets',
    code: 'pole-projets',
    name: 'Pôle Projets et Actions de Terrain',
    description:
      'Planification opérationnelle, coordination logistique et suivi des initiatives solidaires sur le terrain.',
    leadName: 'Khadija Sarr',
    missions: [
      'Structurer les fiches projets, calendriers et besoins matériels',
      'Coordonner les équipes terrain lors des campagnes et rencontres',
    ],
    objectives: [
      'Garantir le suivi mensuel de l’avancement des projets actifs',
      'Produire un compte rendu systématique après chaque action',
    ],
    programSummary: 'Pilotage des actions de proximité et des rencontres publiques.',
    achievementsLog: 'Cadre méthodologique de gestion de projet mis en place.',
  },
  {
    id: 'pole-etudes',
    code: 'pole-etudes',
    name: 'Pôle Études, Documentation et Suivi-Évaluation',
    description:
      "Pilotage de l'Observatoire des violences, questionnaires anonymes et mesure rigoureuse de l'impact des actions sans données identifiantes.",
    leadName: 'Dr Aminata Gueye',
    missions: [
      'Concevoir des enquêtes anonymes et non identifiantes',
      'Séparer strictement les données statistiques des dossiers individuels',
    ],
    objectives: [
      'Publier des notes de synthèse annuelles sur les besoins observés',
      'Mesurer l’impact réel des campagnes de sensibilisation',
    ],
    programSummary: 'Mise en place des protocoles conformes aux principes CDP Sénégal.',
    achievementsLog: 'Grille d’indicateurs anonymisés validée.',
  },
];

export const INITIAL_STRUCTURES: DirectoryStructure[] = [
  {
    id: 'struct-police-17',
    name: 'Police Secours Sénégal',
    presentation: "Numéro d'urgence national de la Police nationale pour toute situation de danger immédiat.",
    domain: 'Urgence et protection immédiate',
    type: 'Service public',
    city: 'National (Sénégal)',
    address: 'Commissariats et brigades de proximité',
    phone: '17',
    accessConditions: 'Appel gratuit 24h/24 et 7j/7 depuis tout téléphone',
    isEmergency: true,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-12-01',
  },
  {
    id: 'struct-gendarmerie-800',
    name: 'Gendarmerie Nationale (Numéro Vert)',
    presentation: 'Ligne verte gratuite de la Gendarmerie nationale pour signalement et protection urgente.',
    domain: 'Urgence et sécurité publique',
    type: 'Service public',
    city: 'National (Sénégal)',
    address: 'Brigades territoriales de gendarmerie',
    phone: '800 00 20 20',
    accessConditions: 'Appel gratuit 24h/24',
    isEmergency: true,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-12-01',
  },
  {
    id: 'struct-samu-1515',
    name: 'SAMU National (Urgences Médicales)',
    presentation: 'Prise en charge et orientation médicale d’urgence sur le territoire sénégalais.',
    domain: 'Urgence médicale et secours',
    type: 'Service public',
    city: 'Dakar & Régions',
    address: 'Hôpital Fann / Centres hospitaliers régionaux',
    phone: '1515',
    accessConditions: 'Appel d’urgence médicale 24h/24',
    isEmergency: true,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-12-01',
  },
  {
    id: 'struct-ginddi-116',
    name: 'Centre Ginddi (Numéro Vert 116)',
    presentation:
      "Structure publique relevant du Ministère en charge de la Famille pour l'écoute, la protection et l'hébergement temporaire des enfants et personnes vulnérables.",
    domain: 'Écoute, protection et hébergement',
    type: 'Service public',
    city: 'Dakar (Liberté VI)',
    address: 'Sicap Liberté VI, Dakar',
    phone: '116',
    accessConditions: 'Ligne verte gratuite : écoute et orientation',
    isEmergency: true,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-12-01',
  },
  {
    id: 'struct-ajs',
    name: 'Association des Juristes Sénégalaises (AJS), Boutiques de Droit',
    presentation:
      'Accueil, information juridique gratuite et accompagnement des femmes et jeunes filles dans l’accès au droit et à la justice.',
    domain: 'Information et accompagnement juridique',
    type: 'Organisation spécialisée',
    city: 'Dakar, Pikine, Kaolack, Saint-Louis',
    address: 'Sacré-Cœur & Boutiques de Droit régionales',
    phone: '+221 33 825 00 00',
    email: 'contact@ajs.sn',
    accessConditions: 'Accueil gratuit sur place ou prise de rendez-vous',
    isEmergency: false,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-11-28',
  },
  {
    id: 'struct-clvf',
    name: 'Comité de Lutte contre les Violences faites aux Femmes (CLVF)',
    presentation:
      "Écoute psychologique, sensibilisation communautaire et accompagnement social des personnes victimes de violences.",
    domain: 'Écoute et accompagnement psychosocial',
    type: "Structure d'écoute",
    city: 'Dakar (Médina / Parcelles Assainies)',
    address: 'Dakar et antennes régionales',
    phone: '+221 33 842 15 15',
    accessConditions: 'Accueil confidentiel du lundi au vendredi',
    isEmergency: false,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-11-25',
  },
  {
    id: 'struct-aemo',
    name: 'Services Sociaux / AEMO : Action Éducative en Milieu Ouvert',
    presentation:
      'Services publics de protection sociale, médiation familiale encadrée et suivi des mineurs et familles en difficulté.',
    domain: 'Protection sociale et judiciaire',
    type: 'Structure sociale',
    city: 'Dakar, Thiès, Ziguinchor, Saint-Louis',
    address: 'Tribunaux de Grande Instance et centres sociaux départementaux',
    phone: 'Renseignement Tribunal / Centre social',
    accessConditions: 'Ouvert aux heures administratives',
    isEmergency: false,
    isOfficialPartner: false,
    validated: true,
    lastVerifiedAt: '2026-11-20',
  },
];

export const INITIAL_RESOURCES: ResourceArticle[] = [
  {
    id: 'res-comprendre-violences',
    title: 'Comprendre les différentes formes de violences et sortir du silence',
    category: 'Article pédagogique',
    summary:
      'Repères clairs pour identifier les violences psychologiques, économiques, physiques ou numériques sans culpabilisation.',
    content:
      "La violence ne se résume pas aux coups visibles. Elle s'installe souvent de manière progressive par l'isolement, le contrôle financier, la dévalorisation permanente ou la menace.\n\nReconnaître une situation de violence est une étape difficile mais essentielle. À l'Association Renaître (Këru Soutura), nous rappelons que la responsabilité d'un acte violent incombe exclusivement à son auteur, jamais à la personne qui le subit.\n\nSi vous ressentez une peur constante, une perte d'autonomie ou une pression psychologique durable, vous pouvez demander une écoute ou une orientation confidentielle sans obligation de déposer plainte immédiatement.",
    author: 'Pôle Prévention et Sensibilisation',
    publishedDate: '2026-11-15',
    status: 'publié',
    downloadLabel: 'Fiche repère PDF (Synthèse)',
    language: 'fr',
  },
  {
    id: 'res-droits-senegal',
    title: 'Droits fondamentaux et protection juridique au Sénégal : repères pratiques',
    category: 'Droits fondamentaux',
    summary:
      'Présentation accessible du cadre légal sénégalais, du certificat médical gratuit en cas de violences et des démarches auprès des Boutiques de Droit.',
    content:
      "Au Sénégal, l'intégrité physique et morale de chaque personne est protégée par la Constitution et le Code pénal, notamment les dispositions réprimant les violences domestiques, les agressions sexuelles et les atteintes aux personnes vulnérables.\n\nEn pratique, une personne victime peut solliciter un certificat médical constatant les faits auprès d'une structure de santé publique, s'adresser aux services sociaux ou consulter gratuitement les Boutiques de Droit (AJS) pour connaître ses options avant toute procédure.\n\nL'Association Renaître ne remplace pas un avocat ni un officier de police judiciaire : notre rôle est de vous informer sereinement et de vous orienter vers les structures habilitées.",
    author: 'Pôle Accompagnement et Orientation',
    publishedDate: '2026-11-28',
    status: 'publié',
    downloadLabel: 'Guide juridique citoyen',
    language: 'fr',
  },
  {
    id: 'res-plan-securite',
    title: 'Guide pratique : préparer sa mise en sécurité et préserver ses preuves',
    category: 'Guide pratique',
    summary:
      'Conseils concrets et discrets pour protéger ses documents essentiels, sécuriser son téléphone et contacter une personne de confiance.',
    content:
      "Lorsque l'on envisage de quitter un environnement dangereux ou de demander de l'aide, la prudence reste prioritaire.\n\n1. Rassemblez si possible en lieu sûr vos pièces d'identité, livret de famille, carnet de santé et documents administratifs.\n2. Identifiez un proche ou un point relais de confiance.\n3. En cas de violences numériques, changez vos mots de passe depuis un appareil sûr et conservez des captures datées sans vous mettre en danger.\n4. Mémorisez les numéros d'urgence nationaux (Police 17, Gendarmerie 800 00 20 20, SAMU 1515, Centre Ginddi 116).",
    author: 'Pôle Accompagnement et Orientation',
    publishedDate: '2026-12-03',
    status: 'publié',
    downloadLabel: 'Mémo sécurité personnelle',
    language: 'fr',
  },
  {
    id: 'res-campagne-keru-soutura',
    title: 'Campagne « Këru Soutura dans la cité » : briser l’isolement avec dignité',
    category: 'Campagne de prévention',
    summary:
      'Retour sur la campagne communautaire de sensibilisation à Dakar et en banlieue autour de la solidarité de voisinage et de la prévention.',
    content:
      "Lancée à Dakar, la campagne « Këru Soutura dans la cité » réunit leaders communautaires, travailleurs sociaux, associations de quartier et jeunes bénévoles autour d'un objectif commun : créer des espaces de dialogue respectueux et prévenir les violences avant qu'elles ne s'aggravent.\n\nL'approche privilégie l'écoute, l'éducation aux droits et la mobilisation solidaire plutôt que la stigmatisation.",
    author: 'Pôle Communication et Mobilisation',
    publishedDate: '2026-12-08',
    status: 'publié',
    language: 'fr',
  },
];

export const INITIAL_EVENTS: PublicEvent[] = [
  {
    id: 'evt-causerie-parcelles',
    title: 'Causerie communautaire : Écouter sans juger, orienter avec sûreté',
    description:
      'Rencontre ouverte aux habitants, relais communautaires et jeunes autour de la prévention des violences et de la solidarité de proximité.',
    eventType: 'Rencontre communautaire',
    date: '2026-12-19',
    time: '15:30',
    location: 'Maison de la Culture, Parcelles Assainies, Dakar',
    poleId: 'pole-prevention',
    isPublic: true,
    participantsCount: 45,
  },
  {
    id: 'evt-atelier-droits',
    title: 'Atelier d’information juridique et accès aux structures de protection',
    description:
      'Session pédagogique animée avec des intervenants spécialisés sur les démarches d’orientation et les droits fondamentaux.',
    eventType: 'Atelier',
    date: '2026-12-27',
    time: '10:00',
    location: 'Salle polyvalente Liberté VI, Dakar',
    poleId: 'pole-accompagnement',
    isPublic: true,
    participantsCount: 30,
  },
  {
    id: 'evt-forum-benevoles',
    title: 'Matinée d’accueil et de formation des nouveaux bénévoles',
    description:
      'Présentation de la charte éthique, de la confidentialité (CDP) et des 6 pôles opérationnels de l’association.',
    eventType: 'Conférence',
    date: '2027-01-09',
    time: '09:30',
    location: 'Siège opérationnel Renaître, Dakar',
    poleId: 'pole-communication',
    isPublic: true,
    participantsCount: 25,
  },
];

export const INITIAL_MEMBERS: AssociationMember[] = [
  {
    id: 'mem-hady',
    fullName: 'Hady Konaré',
    email: 'hadykonare607@gmail.com',
    phone: '+221 77 000 00 01',
    category: 'Membre fondateur',
    roleTitle: 'Super administrateur / Bureau exécutif',
    poleId: 'pole-accompagnement',
    skills: ['Gouvernance associative', 'Protection des données', 'Coordination'],
    status: 'Actif',
    membershipPaid: true,
    joinedAt: '2026-01-15',
    historyNote: 'Membre fondateur et administrateur général de la plateforme.',
  },
  {
    id: 'mem-mariama',
    fullName: 'Mariama Ndiaye',
    email: 'mariama.ndiaye@renaitre.sn',
    phone: '+221 77 000 00 02',
    category: 'Membre actif',
    roleTitle: 'Responsable Pôle Accompagnement',
    poleId: 'pole-accompagnement',
    skills: ['Écoute active', 'Orientation sociale', 'Médiation'],
    status: 'Actif',
    membershipPaid: true,
    joinedAt: '2026-02-01',
    historyNote: 'Habilitée au traitement confidentiel des orientations.',
  },
  {
    id: 'mem-fatou',
    fullName: 'Fatou Sall',
    email: 'fatou.sall@renaitre.sn',
    phone: '+221 77 000 00 03',
    category: 'Membre fondateur',
    roleTitle: 'Trésorière générale',
    poleId: 'pole-partenariats',
    skills: ['Gestion financière', 'Audit associatif', 'Subventions'],
    status: 'Actif',
    membershipPaid: true,
    joinedAt: '2026-01-15',
    historyNote: 'En charge du suivi comptable et des rapports financiers.',
  },
  {
    id: 'mem-ousmane',
    fullName: 'Ousmane Diallo',
    email: 'ousmane.diallo@renaitre.sn',
    category: 'Membre actif',
    roleTitle: 'Responsable Pôle Prévention',
    poleId: 'pole-prevention',
    skills: ['Animation communautaire', 'Pédagogie', 'Wolof / Français'],
    status: 'Actif',
    membershipPaid: true,
    joinedAt: '2026-03-10',
  },
  {
    id: 'mem-cheikh',
    fullName: 'Cheikh Tidiane Fall',
    email: 'cheikh.fall@renaitre.sn',
    category: 'Bénévole',
    roleTitle: 'Bénévole mobilisation et terrain',
    poleId: 'pole-communication',
    skills: ['Communication', 'Logistique événementielle'],
    status: 'Actif',
    membershipPaid: false,
    joinedAt: '2026-05-20',
  },
];

export const INITIAL_PROJECTS: AssociationProject[] = [
  {
    id: 'proj-annuaire-national',
    title: 'Consolidation de l’annuaire vérifié des structures au Sénégal',
    objectives:
      'Vérifier trimestriellement les numéros d’urgence, structures sociales et juridiques dans les 14 régions.',
    poleId: 'pole-partenariats',
    leadName: 'Aïssatou Ba',
    assignedMembersCount: 4,
    startDate: '2026-10-01',
    dueDate: '2026-12-30',
    status: 'En cours',
    progress: 75,
    resourcesNeeded: 'Appels de vérification et fiches de validation',
    reportSummary: '7 structures clés validées et publiées dans la première vague.',
  },
  {
    id: 'proj-campagne-dakar',
    title: 'Cycle de sensibilisation « Këru Soutura dans la cité »',
    objectives:
      'Organiser 6 rencontres de quartier à Dakar et Pikine sur la prévention et l’accès aux droits.',
    poleId: 'pole-prevention',
    leadName: 'Ousmane Diallo',
    assignedMembersCount: 8,
    startDate: '2026-11-01',
    dueDate: '2027-02-28',
    status: 'En cours',
    progress: 50,
    resourcesNeeded: 'Supports imprimés bilingues, salle communautaire',
  },
  {
    id: 'proj-charte-cdp',
    title: 'Mise en conformité CDP Sénégal & minimisation des données',
    objectives:
      'Formaliser la politique de conservation, les journaux d’accès sensibles et le recueil du consentement.',
    poleId: 'pole-etudes',
    leadName: 'Dr Aminata Gueye',
    assignedMembersCount: 3,
    startDate: '2026-09-01',
    dueDate: '2026-11-30',
    status: 'Terminé',
    progress: 100,
    evaluationResult: 'Charte adoptée et intégrée au formulaire d’orientation.',
  },
];

export const INITIAL_MEETINGS: MeetingRecord[] = [
  {
    id: 'meet-be-dec',
    title: 'Réunion mensuelle du Bureau exécutif (Décembre 2026)',
    meetingType: 'Bureau exécutif',
    date: '2026-12-15',
    time: '18:00',
    location: 'Dakar / Visioconférence sécurisée',
    agenda:
      '1. Validation de la plateforme numérique.\n2. Bilan des demandes d’orientation.\n3. Calendrier des campagnes de fin d’année.',
    participants: ['Présidente', 'Secrétaire générale', 'Trésorière', 'Super administrateur'],
    minutesPV: 'Ordre du jour préparé par le Secrétariat général.',
    decisions: 'Maintien strict de la séparation entre statistiques observatoire et dossiers confidentiels.',
    actionItems: 'Finaliser la revue de l’annuaire avant le 25 décembre.',
    status: 'Programmée',
  },
  {
    id: 'meet-poles-nov',
    title: 'Comité de coordination des 6 pôles opérationnels',
    meetingType: 'Comité de suivi',
    date: '2026-11-24',
    time: '17:30',
    location: 'Salle de réunion Liberté VI, Dakar',
    agenda: 'Synchronisation des actions de terrain et préparation des fiches pratiques.',
    participants: ['Responsable Accompagnement', 'Responsable Prévention', 'Responsable Études'],
    minutesPV: 'Chaque pôle a présenté son programme trimestriel et ses besoins en bénévoles.',
    decisions: 'Publication du guide de sécurité personnelle et du calendrier public.',
    actionItems: 'Remontée des comptes rendus de terrain dans l’espace projet.',
    status: 'Tenue',
  },
];

export const INITIAL_PARTNERSHIPS: PartnershipRecord[] = [
  {
    id: 'part-ajs',
    organization: 'Association des Juristes Sénégalaises (AJS)',
    domain: 'Accompagnement juridique et droits humains',
    contactName: 'Coordination Boutiques de Droit',
    contactEmail: 'contact@ajs.sn',
    status: 'Discussion en cours',
    conventionRef: 'PROJET-CONV-2026-01',
    lastExchangeNote: 'Échange positif sur le protocole de référencement juridique sans doublon.',
    collaborationHistory: 'Réunion exploratoire tenue en novembre 2026.',
  },
  {
    id: 'part-mairie-pa',
    organization: 'Mairie des Parcelles Assainies, Service Action Sociale',
    domain: 'Mise à disposition d’espaces et médiation locale',
    contactName: 'Direction Action Sociale',
    status: 'Partenaire confirmé',
    conventionRef: 'CONV-PA-2026-04',
    lastExchangeNote: 'Mise à disposition confirmée pour la causerie communautaire de décembre.',
    collaborationHistory: 'Partenariat actif sur les campagnes de quartier.',
  },
];

export const INITIAL_FINANCIAL_ENTRIES: FinancialEntry[] = [
  {
    id: 'fin-cotis-01',
    entryType: 'Recette',
    category: 'Cotisation',
    amountXof: 250000,
    date: '2026-10-10',
    description: 'Cotisations annuelles des membres fondateurs et actifs (vague 1)',
    receiptRef: 'REC-2026-001',
    recordedBy: 'Fatou Sall (Trésorière)',
  },
  {
    id: 'fin-don-02',
    entryType: 'Recette',
    category: 'Don',
    amountXof: 400000,
    date: '2026-11-05',
    description: 'Contribution solidaire pour l’impression des guides de sensibilisation',
    receiptRef: 'REC-2026-002',
    recordedBy: 'Fatou Sall (Trésorière)',
  },
  {
    id: 'fin-dep-01',
    entryType: 'Dépense',
    category: 'Communication',
    amountXof: 115000,
    date: '2026-11-18',
    projectTitle: 'Cycle de sensibilisation « Këru Soutura dans la cité »',
    description: 'Impression de 300 livrets d’information sur les droits fondamentaux',
    receiptRef: 'FACT-2026-014',
    recordedBy: 'Fatou Sall (Trésorière)',
  },
  {
    id: 'fin-dep-02',
    entryType: 'Dépense',
    category: 'Activité terrain',
    amountXof: 75000,
    date: '2026-12-02',
    projectTitle: 'Cycle de sensibilisation « Këru Soutura dans la cité »',
    description: 'Logistique et sonorisation pour atelier communautaire',
    receiptRef: 'FACT-2026-019',
    recordedBy: 'Fatou Sall (Trésorière)',
  },
];

export const INITIAL_SURVEYS: ObservatorySurvey[] = [
  {
    id: 'surv-besoins-2026',
    title: 'Baromètre anonyme de perception des besoins d’information et de protection',
    thematic: 'Accès à l’information et aux structures',
    description:
      'Questionnaire strictement anonyme et non identifiant destiné à mieux orienter nos campagnes de sensibilisation. Distinct des demandes d’orientation individuelles.',
    status: 'Active',
    peopleSensitized: 380,
    participantsCount: 74,
    questions: [
      'Région de résidence (donnée agrégée)',
      'Thématique prioritaire de sensibilisation souhaitée',
      'Frein principal identifié dans l’accès aux structures d’aide',
    ],
  },
];
