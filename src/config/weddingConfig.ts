export type Language = 'gu' | 'en';
export interface Localized {
  gu: string;
  en: string;
}
export interface Venue {
  id: string;
  name: Localized;
  address: Localized;
  mapsUrl?: string;
  directionsUrl?: string;
  photo?: string;
}
export interface Ceremony {
  id: string;
  enabled: boolean;
  title: Localized;
  description: Localized;
  /** Local wall time in weddingConfig.timezone, e.g. 2027-02-14T11:30:00. */
  dateTime: string | null;
  endDateTime?: string;
  timezone?: string;
  venueId: string | null;
  kind:
    | 'lagna-lekhan'
    | 'ganesh'
    | 'mandap'
    | 'mameru'
    | 'graha-shanti'
    | 'garba'
    | 'baraat'
    | 'haldi'
    | 'mehendi'
    | 'wedding'
    | 'sangeet'
    | 'other';
  category: 'ceremony' | 'meal' | 'refreshment' | 'travel';
  timingType?: 'exact' | 'range' | 'programme' | 'invitation';
  timingLabel?: Localized;
  relatedCeremonyId?: string;
  transportation?: { departure: Localized; destinationVenueId: string; message: Localized };
  theme?: { ink: string; paper: string; accent: string };
  main?: boolean;
  dressCode?: Localized;
  illustration?: string;
}
export interface WeddingDay {
  id: string;
  date: string;
  title: Localized;
}
export interface FamilyGroup {
  id: string;
  enabled: boolean;
  title: Localized;
  message?: Localized;
  names: Localized[];
  photo?: string;
}
export interface GalleryPhoto {
  id: string;
  src: string | null;
  objectPosition?: string;
  alt: Localized;
  caption: Localized;
}
export interface WeddingConfig {
  bride: { name: Localized; initial: string };
  groom: { name: Localized; initial: string };
  brideFirst: boolean;
  dateTime: string | null;
  timezone: string;
  hinduDate: Localized | null;
  blessings: Localized[];
  familyDeity: Localized | null;
  invitation: {
    salutation: Localized;
    intro: Localized;
    brideFamily: Localized | null;
    groomFamily: Localized | null;
    message: Localized;
    closing: Localized;
  };
  days: WeddingDay[];
  closing: { title: Localized; message: Localized; anticipation: Localized };
  ceremonies: Ceremony[];
  venues: Venue[];
  families: FamilyGroup[];
  story: Localized;
  relationshipTimeline: { title: Localized; description: Localized; date: Localized }[];
  photos: GalleryPhoto[];
  portrait: string | null;
  contacts: { name: Localized; phone: string; whatsapp?: string }[];
  familyAddress: Localized;
  music: { src: string | null; enabled: boolean; defaultOn: boolean; volume: number };
  palette: { maroon: string; ivory: string; gold: string; rose: string; green: string };
  fonts: { gujarati: string; heading: string; names: string };
  defaultLanguage: Language;
  sections: {
    saveTheDate: boolean;
    invitation: boolean;
    timeline: boolean;
    family: boolean;
    countdown: boolean;
    gallery: boolean;
    venues: boolean;
    contact: boolean;
    story: boolean;
  };
  rsvp: { enabled: boolean; whatsapp: string; message: Localized };
  sharing: {
    title: Localized;
    description: Localized;
    url: string;
    image: string;
    replay: boolean;
  };
}

/** Confirmed details from the family’s update. Unknown family data and muhurat remain unset. */
export const weddingConfig: WeddingConfig = {
  bride: {
    name: {
      gu: 'જીલ',
      en: 'Jeel',
    },
    initial: 'J',
  },
  groom: {
    name: {
      gu: 'ઋત્વિક',
      en: 'Hritvik',
    },
    initial: 'H',
  },
  brideFirst: true,
  dateTime: '2027-01-24T16:00:00+05:30',
  timezone: 'Asia/Kolkata',
  hinduDate: null,
  blessings: [
    {
      gu: '॥ શ્રી ગણેશાય નમઃ ॥',
      en: 'Om Shree Ganeshay Namah',
    },
  ],
  familyDeity: null,
  invitation: {
    salutation: {
      gu: 'સ્નેહી સ્વજન,',
      en: 'To our dearest family & friends,',
    },
    intro: {
      gu: 'પરિવારજનોના શુભ આશીર્વાદ સાથે',
      en: 'Together with their families',
    },
    brideFamily: null,
    groomFamily: null,
    message: {
      gu: 'ના શુભ લગ્ન પ્રસંગે આપ સહપરિવાર પધારી નવદંપતીને આશીર્વાદ આપશો તેવી હાર્દિક વિનંતી.',
      en: 'Cordially invite you and your family to celebrate their joyous union and bless them as they begin a beautiful new chapter together.',
    },
    closing: {
      gu: 'આપની ઉપસ્થિતિ એ જ અમારો આનંદ.',
      en: 'Your presence is our greatest joy.',
    },
  },
  ceremonies: [
    {
      id: 'lagna-lekhan',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'લગ્ન લેખન',
        en: 'Lagna Lekhan',
      },
      description: {
        gu: 'પરંપરાગત વિધિ અને શુભ આશીર્વાદ સાથે લગ્નોત્સવની મંગલ શરૂઆત.',
        en: 'The auspicious beginning of the wedding celebrations with traditional rituals and blessings.',
      },
      dateTime: '2027-01-21T08:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'lagna-lekhan',
      theme: {
        ink: '#785922',
        paper: '#fff7e6',
        accent: '#b99145',
      },
    },
    {
      id: 'lunch-21',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Lunch',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-21T11:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
    },
    {
      id: 'mehendi',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'મહેંદી રસમ',
        en: 'Mehendi Ceremony',
      },
      description: {
        gu: 'મહેંદીના સુંદર રંગો, હાસ્ય અને આનંદથી ભરેલો યાદગાર પ્રસંગ.',
        en: 'An afternoon filled with beautiful henna designs, laughter, love and joyful celebrations.',
      },
      dateTime: '2027-01-21T13:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'mehendi',
      theme: {
        ink: '#24543d',
        paper: '#edf3e8',
        accent: '#b69b55',
      },
    },
    {
      id: 'sangeet',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'સંગીત કાર્યક્રમ',
        en: 'Sangeet',
      },
      description: {
        gu: 'સંગીતના તાલે, નૃત્ય અને પરિવારજનોના આનંદ સાથે લગ્નોત્સવની યાદગાર ઉજવણી.',
        en: 'Celebrate love through music, dance, laughter and unforgettable performances by family and friends.',
      },
      dateTime: '2027-01-21T13:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'sangeet',
      theme: {
        ink: '#4c2867',
        paper: '#eee5f3',
        accent: '#b39450',
      },
      timingType: 'programme',
      timingLabel: {
        gu: 'બપોરે ૧:૦૦ કલાકથી મહેંદી અને સંગીત કાર્યક્રમ.',
        en: 'Part of the Mehendi & Sangeet programme beginning at 1:00 PM.',
      },
      relatedCeremonyId: 'mehendi',
    },
    {
      id: 'refreshments-21',
      enabled: true,
      category: 'refreshment',
      title: {
        gu: 'ચા નાસ્તો',
        en: 'Tea and Refreshments',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-21T16:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
    },
    {
      id: 'dinner-21',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Dinner',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-21T19:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
    },
    {
      id: 'ganesh-sthapana',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'ગણેશ સ્થાપના',
        en: 'Ganesh Sthapana',
      },
      description: {
        gu: 'લગ્ન પ્રસંગ નિર્વિઘ્ને પૂર્ણ થાય તે માટે ભગવાન શ્રી ગણેશની સ્થાપના અને પૂજન.',
        en: "Seeking Lord Ganesha's divine blessings for an auspicious and joyful wedding.",
      },
      dateTime: '2027-01-22T07:00:00',
      timezone: 'Asia/Kolkata',
      venueId: null,
      kind: 'ganesh',
      theme: {
        ink: '#934819',
        paper: '#fff0d6',
        accent: '#bc8a3b',
      },
    },
    {
      id: 'mandap-muhurat',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'મંડપ મુહૂર્ત',
        en: 'Mandap Muhurat',
      },
      description: {
        gu: 'લગ્નની મંગલમય તૈયારીઓ માટે શુભ મુહૂર્તમાં કરવામાં આવતી પરંપરાગત વિધિ.',
        en: 'A sacred traditional ceremony marking the auspicious beginning of wedding preparations.',
      },
      dateTime: '2027-01-22T07:00:00',
      timezone: 'Asia/Kolkata',
      venueId: null,
      kind: 'mandap',
      theme: {
        ink: '#641e2b',
        paper: '#fff8ea',
        accent: '#b79755',
      },
      endDateTime: '2027-01-22T09:00:00',
      timingType: 'range',
      timingLabel: {
        gu: 'સવારે ૭:૦૦ થી ૯:૦૦ કલાકે',
        en: '7:00 AM to 9:00 AM',
      },
    },
    {
      id: 'mameru',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'મામેરું',
        en: 'Mameru',
      },
      description: {
        gu: 'મામા અને મોસાળ પક્ષના પ્રેમ, આશીર્વાદ અને લાગણીથી ભરેલો પરંપરાગત પ્રસંગ.',
        en: 'A heartfelt Gujarati tradition celebrating the love, blessings and affection of the maternal family.',
      },
      dateTime: '2027-01-22T09:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'prajapati-wadi',
      kind: 'mameru',
      theme: {
        ink: '#79263b',
        paper: '#f6e3df',
        accent: '#b29158',
      },
    },
    {
      id: 'graha-shanti',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'ગ્રહ શાંતિ',
        en: 'Graha Shanti',
      },
      description: {
        gu: 'નવદંપતીના સુખ, શાંતિ, સમૃદ્ધિ અને મંગલમય જીવન માટે કરવામાં આવતી પવિત્ર વિધિ.',
        en: 'A sacred ceremony seeking peace, prosperity, harmony and divine blessings for the couple.',
      },
      dateTime: '2027-01-22T13:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'graha-shanti',
      theme: {
        ink: '#83602d',
        paper: '#faf1db',
        accent: '#bd9a50',
      },
    },
    {
      id: 'bus-to-garba',
      enabled: true,
      category: 'travel',
      title: {
        gu: 'બેચરાજી જવા બસ પ્રસ્થાન',
        en: 'Bus to Becharaji',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-22T18:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
      relatedCeremonyId: 'raas-garba',
      transportation: {
        departure: {
          gu: 'વિનાયક પાર્ક સોસાયટી, મહેસાણા',
          en: 'Vinayak Park Society, Mehsana',
        },
        destinationVenueId: 'vishranti-gruh',
        message: {
          gu: 'સાંજે ૬ કલાકે બસ મહેસાણા ખાતે વિનાયક પાર્ક સોસાયટીથી બેચરાજી મુકામે જવા રવાના થશે.',
          en: 'The bus will depart from Vinayak Park Society, Mehsana, at 6:00 PM for Becharaji.',
        },
      },
    },
    {
      id: 'dinner-22',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Dinner',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-22T19:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vishranti-gruh',
      kind: 'other',
      relatedCeremonyId: 'raas-garba',
    },
    {
      id: 'raas-garba',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'રાસ ગરબા',
        en: 'Raas Garba',
      },
      description: {
        gu: 'ગુજરાતની પરંપરાગત રાસ ગરબા, દાંડિયા અને સંગીતના તાલે આનંદમય ઉજવણી.',
        en: 'An enchanting evening of traditional Gujarati Garba, Dandiya, music and celebration.',
      },
      dateTime: '2027-01-22T20:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vishranti-gruh',
      kind: 'garba',
      theme: {
        ink: '#870b51',
        paper: '#f8e4ef',
        accent: '#b48d43',
      },
    },
    {
      id: 'lunch-23',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Lunch',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-23T11:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
    },
    {
      id: 'travel-to-haldi',
      enabled: true,
      category: 'travel',
      title: {
        gu: 'બેચરાજી પ્રસ્થાન',
        en: 'Travel to Becharaji',
      },
      description: {
        gu: 'હલ્દી કાર્યક્રમ માટે મહેસાણાથી બેચરાજી જવાનું રહેશે.',
        en: 'Departure from Mehsana to Becharaji for the Haldi ceremony.',
      },
      dateTime: '2027-01-23T13:30:00',
      timezone: 'Asia/Kolkata',
      venueId: null,
      kind: 'other',
      relatedCeremonyId: 'haldi',
      transportation: {
        departure: {
          gu: 'મહેસાણા',
          en: 'Mehsana',
        },
        destinationVenueId: 'vishranti-gruh',
        message: {
          gu: 'બપોરે ૧:૩૦ કલાકે મહેસાણાથી બેચરાજી જવાનું રહેશે.',
          en: 'Departure from Mehsana to Becharaji at 1:30 PM for the Haldi ceremony.',
        },
      },
    },
    {
      id: 'haldi',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'હલ્દી કાર્યક્રમ',
        en: 'Haldi Ceremony',
      },
      description: {
        gu: 'હલ્દીના શુભ રંગો, ફૂલો, હાસ્ય અને પરિવારજનોના આશીર્વાદથી ભરેલો આનંદમય પ્રસંગ.',
        en: 'A colourful celebration filled with turmeric, flowers, laughter and blessings for the beautiful journey ahead.',
      },
      dateTime: '2027-01-23T14:30:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vishranti-gruh',
      kind: 'haldi',
      theme: {
        ink: '#855918',
        paper: '#fff0b9',
        accent: '#cb7b25',
      },
    },
    {
      id: 'dinner-23',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'જમણવાર',
        en: 'Dinner Feast',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-23T19:30:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vishranti-gruh',
      kind: 'other',
    },
    {
      id: 'lunch-24',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Lunch',
      },
      description: {
        gu: '',
        en: '',
      },
      dateTime: '2027-01-24T11:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'vinayak-park',
      kind: 'other',
    },
    {
      id: 'baraat',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'જાન આગમન',
        en: 'Baraat Arrival',
      },
      description: {
        gu: 'ઢોલ-નગારાં, સંગીત અને હર્ષોલ્લાસ સાથે જાનનું હાર્દિક સ્વાગત.',
        en: 'Welcoming the groom and his family with traditional festivities, music and heartfelt celebrations.',
      },
      dateTime: '2027-01-24T16:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'crystal-green',
      kind: 'baraat',
      theme: {
        ink: '#9b411b',
        paper: '#fbe9d7',
        accent: '#b38b3b',
      },
    },
    {
      id: 'wedding',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'લગ્ન આમંત્રણ',
        en: 'Wedding Invitation',
      },
      description: {
        gu: 'જીલ અને ઋત્વિકના જીવનના નવા અધ્યાયની મંગલ શરૂઆત અને પવિત્ર લગ્નબંધનના શુભ પ્રસંગે આપની ઉપસ્થિતિ અને આશીર્વાદ પ્રાર્થનીય છે.',
        en: 'Witness the beginning of a beautiful lifelong journey as Jeel and Hritvik unite in the sacred bond of marriage.',
      },
      dateTime: '2027-01-24T16:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'crystal-green',
      kind: 'wedding',
      theme: {
        ink: '#641e2b',
        paper: '#fff6e6',
        accent: '#c5a059',
      },
      timingType: 'invitation',
      timingLabel: {
        gu: 'બપોરે ૪:૦૦ કલાકથી · આમંત્રણ અને જાન આગમન',
        en: '4:00 PM onwards · invitation & Baraat arrival',
      },
      relatedCeremonyId: 'baraat',
    },
    {
      id: 'hasta-melap',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'હસ્ત મેળાપ',
        en: 'Hasta Melap (Wedding Ceremony)',
      },
      description: { gu: '', en: '' },
      dateTime: '2027-01-24T19:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'crystal-green',
      kind: 'wedding',
      theme: {
        ink: '#641e2b',
        paper: '#fff6e6',
        accent: '#c5a059',
      },
      main: true,
      timingType: 'exact',
    },
    {
      id: 'dinner-24',
      enabled: true,
      category: 'meal',
      title: {
        gu: 'ભોજન',
        en: 'Dinner',
      },
      description: { gu: '', en: '' },
      dateTime: '2027-01-24T19:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'crystal-green',
      kind: 'other',
    },
    {
      id: 'kanya-vidai',
      enabled: true,
      category: 'ceremony',
      title: {
        gu: 'કન્યા વિદાય',
        en: "Kanya Vidai (Bride's Farewell)",
      },
      description: { gu: '', en: '' },
      dateTime: '2027-01-24T22:00:00',
      timezone: 'Asia/Kolkata',
      venueId: 'crystal-green',
      kind: 'wedding',
      theme: {
        ink: '#641e2b',
        paper: '#fff6e6',
        accent: '#c5a059',
      },
    },
  ],
  venues: [
    {
      id: 'vinayak-park',
      name: {
        gu: 'વિનાયક પાર્ક સોસાયટી, મહેસાણા',
        en: 'Vinayak Park Society, Mehsana',
      },
      address: {
        gu: '૪૬, વિનાયક પાર્ક સોસાયટી, મહેસાણા',
        en: '46, Vinayak Park Society, Mehsana, Gujarat, India',
      },
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=46%2C%20Vinayak%20Park%20Society%2C%20Mehsana%2C%20Gujarat%2C%20India',
    },
    {
      id: 'prajapati-wadi',
      name: {
        gu: 'પ્રજાપતિ વાડી',
        en: 'Prajapati Wadi',
      },
      address: {
        gu: 'પ્રજાપતિ વાડી, ટીબી રોડ, મહેસાણા',
        en: 'Prajapati Wadi, TB Road, Mehsana, Gujarat, India',
      },
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Prajapati%20Wadi%2C%20TB%20Road%2C%20Mehsana%2C%20Gujarat%2C%20India',
    },
    {
      id: 'vishranti-gruh',
      name: {
        gu: 'વિશ્રાંતિ ગૃહ, બેચરાજી',
        en: 'Vishranti Gruh, Becharaji',
      },
      address: {
        gu: '(વિશ્રાંતિ ગૃહ)\nબેતાલીસ લેઉવા પાટીદાર સમાજની વાડી,\nએડલા રોડ, સરસ્વતી અધ્યાપન મંદિરની નજીક,\nબેચરાજી, જિલ્લો મહેસાણા,\nગુજરાત – ૩૮૪૨૧૦',
        en: '(Vishranti Gruh)\nBetalis Leuva Patidar Samaj Wadi,\nEdla Road, Near Saraswati Adhyapan Mandir,\nBecharaji, Mehsana District,\nGujarat 384210, India',
      },
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=(Vishranti%20Gruh)%20Betalis%20Leuva%20Patidar%20Samaj%20Wadi%2C%20Edla%20Road%2C%20Near%20Saraswati%20Adhyapan%20Mandir%2C%20Becharaji%2C%20Mehsana%20District%2C%20Gujarat%20384210%2C%20India',
    },
    {
      id: 'crystal-green',
      name: {
        gu: 'ક્રિસ્ટલ ગ્રીન પાર્ટી પ્લોટ',
        en: 'Crystal Green Party Plot',
      },
      address: {
        gu: 'ક્રિસ્ટલ ગ્રીન પાર્ટી પ્લોટ,\nદેદિયાસણ GIDC પાસે,\nમોઢેરા રોડ, મહેસાણા',
        en: 'Crystal Green Party Plot,\nNear Dediyasan GIDC,\nModhera Road, Mehsana,\nGujarat, India',
      },
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Crystal%20Green%20Party%20Plot%2C%20Near%20Dediyasan%20GIDC%2C%20Modhera%20Road%2C%20Mehsana%2C%20Gujarat%2C%20India',
    },
  ],
  families: [
    {
      id: 'bride',
      enabled: false,
      title: {
        gu: 'કન્યા પક્ષ',
        en: 'The bride’s family',
      },
      names: [],
      message: {
        gu: 'પ્રેમભર્યું આમંત્રણ',
        en: 'With hearts full of love',
      },
    },
    {
      id: 'groom',
      enabled: false,
      title: {
        gu: 'વર પક્ષ',
        en: 'The groom’s family',
      },
      names: [],
      message: {
        gu: 'સ્નેહભર્યું સ્વાગત',
        en: 'Together in celebration',
      },
    },
    {
      id: 'mameru',
      enabled: false,
      title: {
        gu: 'મામેરું',
        en: 'Mameru',
      },
      names: [],
    },
    {
      id: 'grandparents',
      enabled: false,
      title: {
        gu: 'વડીલોના આશીર્વાદ',
        en: 'With our grandparents’ blessings',
      },
      names: [],
    },
    {
      id: 'invitees',
      enabled: false,
      title: {
        gu: 'વિશેષ આમંત્રિત',
        en: 'Special invitees',
      },
      names: [],
    },
    {
      id: 'hosts',
      enabled: false,
      title: {
        gu: 'નિમંત્રક',
        en: 'Our gracious hosts',
      },
      names: [],
    },
  ],
  story: {
    gu: '',
    en: '',
  },
  relationshipTimeline: [],
  photos: [
    {
      id: 'together',
      src: '/images/jeel-hritvik-forest.webp',
      objectPosition: '50% 65%',
      alt: {
        gu: 'જીલ અને ઋત્વિક જંગલના રસ્તે હાથ પકડીને ચાલતાં',
        en: 'Jeel and Hritvik walking hand in hand along a forest path',
      },
      caption: {
        gu: 'એક નવી શરૂઆત',
        en: 'A beautiful beginning',
      },
    },
    {
      id: 'engagement',
      src: '/images/jeel-hritvik-castle.webp',
      objectPosition: '50% 90%',
      alt: {
        gu: 'જીલ અને ઋત્વિક લીલા પોશાકમાં એકબીજાને જોઈને હસતાં',
        en: 'Jeel and Hritvik smiling at each other in matching green outfits',
      },
      caption: {
        gu: 'પ્રેમભરી યાદો',
        en: 'Little moments, forever memories',
      },
    },
    {
      id: 'forever',
      src: '/images/jeel-hritvik-portrait.webp',
      alt: {
        gu: 'જીલ અને ઋત્વિકનો બગીચામાં સાથે ઊભેલો ફોટો',
        en: 'Jeel and Hritvik posing together in a garden',
      },
      caption: {
        gu: 'સાથ સદાયનો',
        en: 'Together, always',
      },
    },
  ],
  portrait: null,
  contacts: [],
  familyAddress: {
    gu: '',
    en: '',
  },
  music: {
    src: '/music/vela-milan-ni-65-125.m4a',
    enabled: true,
    defaultOn: true,
    volume: 0.35,
  },
  palette: {
    maroon: '#641E2B',
    ivory: '#FFF7E6',
    gold: '#C5A059',
    rose: '#D5A19A',
    green: '#304C3C',
  },
  fonts: {
    gujarati: '"Noto Serif Gujarati", serif',
    heading: '"Cormorant Garamond", serif',
    names: '"Cormorant Garamond", serif',
  },
  defaultLanguage: 'gu',
  sections: {
    saveTheDate: true,
    invitation: true,
    timeline: true,
    family: false,
    countdown: true,
    gallery: true,
    venues: true,
    contact: false,
    story: false,
  },
  rsvp: {
    enabled: false,
    whatsapp: '',
    message: {
      gu: 'નમસ્તે! હું {name}, આપના લગ્ન પ્રસંગે {count} વ્યક્તિઓ સાથે હાજરી આપીશ.',
      en: 'Hello! This is {name}. We would love to join your wedding celebration. Number of guests: {count}.',
    },
  },
  sharing: {
    title: {
      gu: 'જીલ & ઋત્વિક · શુભ વિવાહ',
      en: 'Jeel & Hritvik · Wedding Invitation',
    },
    description: {
      gu: '૨૧–૨૪ જાન્યુઆરી ૨૦૨૭ · શુભ લગ્ન: રવિવાર, ૨૪ જાન્યુઆરી, બપોરે ૪:૦૦ કલાકથી. ક્રિસ્ટલ ગ્રીન પાર્ટી પ્લોટ, મહેસાણા. આપને સ્નેહભર્યું આમંત્રણ.',
      en: '21–24 January 2027 · Join Jeel & Hritvik on Sunday, 24 January, from 4:00 PM IST at Crystal Green Party Plot, Mehsana.',
    },
    url: '',
    image: '/images/social-preview.png',
    replay: true,
  },
  closing: {
    title: {
      gu: 'આપની ઉપસ્થિતિ એ જ અમારો આનંદ.',
      en: 'Your presence is our greatest joy.',
    },
    message: {
      gu: 'આ શુભ પ્રસંગે આપ સહપરિવાર પધારી નવદંપતીને આશીર્વાદ આપી અમારી ખુશીમાં સહભાગી બનશો તેવી હાર્દિક વિનંતી.',
      en: 'We warmly invite you and your family to join us in celebrating this beautiful occasion and bless the newlyweds as they begin their journey together.',
    },
    anticipation: {
      gu: 'આપના આગમનની આતુરતાપૂર્વક રાહ જોઈ રહ્યા છીએ.',
      en: 'We look forward to celebrating with you.',
    },
  },
  days: [
    {
      id: 'day-1',
      date: '2027-01-21',
      title: {
        gu: 'લગ્ન લેખન, મહેંદી અને સંગીત',
        en: 'Lagna Lekhan, Mehendi & Sangeet',
      },
    },
    {
      id: 'day-2',
      date: '2027-01-22',
      title: {
        gu: 'પરંપરાગત વિધિઓ અને રાસ ગરબા',
        en: 'Traditional Rituals & Raas Garba',
      },
    },
    {
      id: 'day-3',
      date: '2027-01-23',
      title: {
        gu: 'હલ્દી કાર્યક્રમ',
        en: 'Haldi Celebrations',
      },
    },
    {
      id: 'day-4',
      date: '2027-01-24',
      title: {
        gu: 'શુભ લગ્ન',
        en: 'The Royal Wedding',
      },
    },
  ],
};
