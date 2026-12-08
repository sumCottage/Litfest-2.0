export type MemberTeamId =
  | 'design'
  | 'content'
  | 'pt'
  | 'management'
  | 'technical'
  | 'photography'
  | 'social-media';

export interface MemberTeamTab {
  id: MemberTeamId;
  label: string;
}

export interface MemberCardItem {
  id: string;
  team: MemberTeamId;
  name: string;
  role: string;
  titleBadge: string;
  photoUrl?: string;
  photoPosition?: string;
  photoScale?: number;
  cardImageUrl?: string;
  instagramUrl?: string;
  shimmer?: boolean;
}

export const MEMBER_TEAMS: MemberTeamTab[] = [
  { id: 'design', label: 'Design' },
  { id: 'content', label: 'Content' },
  { id: 'pt', label: 'PR' },
  { id: 'management', label: 'Management' },
  { id: 'technical', label: 'Technical' },
  { id: 'photography', label: 'Media and Production' },
  { id: 'social-media', label: 'Social Media' },
];

export const CORE_MEMBERS: MemberCardItem[] = [
  {
    id: 'core-1',
    team: 'management',
    name: 'Smita Das',
    role: 'President',
    titleBadge: 'Core Council',
    photoUrl:'/assets/Offices_Bearers/card-1.webp',
    instagramUrl:'https://www.instagram.com/smiiittenn?lqvp=N3dxaGJyM2Y3YXQw'
  },
  {
    id: 'core-2',
    team: 'management',
    name: 'Spandana Kumar Nanda',
    role: 'Vice President',
    titleBadge: 'Core Council',
    photoUrl:'/assets/Offices_Bearers/card-2.webp',
    instagramUrl:'https://www.instagram.com/_spandamnn?gwpx=cHlydHg0bmpmeGFh'
  },
  {
    id: 'core-3',
    team: 'management',
    name: 'Abhishek Kumar',
    role: 'General Secretary',
    titleBadge: 'Core Council',
    photoUrl:'/assets/Offices_Bearers/card-3.webp',
    instagramUrl:'https://www.instagram.com/abhishekjha1905?hvrq=MW4wY3V5bGFjNXhmbg%3D%3D&utm_source=qr'
  },
  {
    id: 'core-4',
    team: 'management',
    name: 'Nitin Prem Jha',
    role: 'Treasurer',
    titleBadge: 'Core Council',
    photoUrl:'/assets/Offices_Bearers/card-4.webp',
    instagramUrl:'https://www.instagram.com/nitin_prem_jha?gwpx=aWZva29pbWk1bm1h'
  },
];

export const ELYSIUM_MEMBERS: MemberCardItem[] = [
  // Design (First card populated; 2-3 empty; 4-9 populated from Design lc)
  {
    id: 'design-1',
    team: 'design',
    name: 'Khushi Jhunjhunwala',
    role: 'Lead',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-1.webp',
    instagramUrl: 'https://www.instagram.com/eldritchorror?avpt=MWJqcnNsYWg1djgwOQ==',
  },
  {
    id: 'design-2',
    team: 'design',
    name: 'Swarup Aryan',
    role: 'Co-Lead',
    titleBadge: 'Design Guild',
    photoUrl: '/assets/members/design/card-12.webp',
    instagramUrl: 'https://www.instagram.com/krxna_812?cnvx=MTNuM3Z6dHE3YTNkMA==',
  },
  {
    id: 'design-3',
    team: 'design',
    name: 'Aditi Jha',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-3.webp',
    instagramUrl:'https://www.instagram.com/dreamsandfadedsakura?evlk=MXJrZDltaDI2Ymc1ZQ=='
  },
  {
    id: 'design-4',
    team: 'design',
    name: 'Samal',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-6.webp',
    instagramUrl: 'https://www.instagram.com/deepshyamal',
  },
  {
    id: 'design-5',
    team: 'design',
    name: 'Moses Maneet Nayak',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-4.webp',
    instagramUrl:'https://www.instagram.com/moses.maneet'
  },
  {
    id: 'design-6',
    team: 'design',
    name: 'Vidhi Rathor',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-5.webp',
    instagramUrl:'https://www.instagram.com/vidhi_rathor_07?knvt=eTBleWV1Y3k3aWI0'
  },
  {
    id: 'design-7',
    team: 'design',
    name: 'Neha Gupta',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-7.webp',
    instagramUrl:'https://www.instagram.com/neha_its_02/'
  },
  {
    id: 'design-8',
    team: 'design',
    name: 'Priyanka Kumari',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-8.webp',
    instagramUrl:'https://www.instagram.com/skyyy_202?cnvx=MW9vbG5oYjQ4bW9scw=='
  },
  {
    id: 'design-9',
    team: 'design',
    name: 'Kanak Janghel',
    role: 'Member',
    titleBadge: 'Design Guild',
    cardImageUrl: '/assets/members/design/card-9.webp',
    instagramUrl: 'https://www.instagram.com/its_katelovely?gwpx=MWF2OTY4NTFkcndkNg==',
  },
 {
    id: 'design-10',
    team: 'design',
    name: 'Harshita Singh',
    role: 'Member',
    titleBadge: 'Design Guild',
    photoUrl: '/assets/members/design/card-11.webp',
    instagramUrl: '#',
},

  // Content (content-4 blank until its own photo is added; 1-3 & 5-15 use unique content assets)
  {
    id: 'content-1',
    team: 'content',
    name: 'Maithilee Mahapatra',
    role: 'Lead',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-1.webp',
    instagramUrl:'https://www.instagram.com/maithileemahapatra?gwpx=aGZ3eW12a3dmbmo0&utm_source=qr'
  },
  {
    id: 'content-2',
    team: 'content',
    name: 'Tanishqa Sharma',
    role: 'Co-Lead',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-2.webp',
    instagramUrl: 'https://www.instagram.com/literallyamelomaniac?knvt=bXNjeG84YXR2MTZl'
  },
   {
    id: 'content-16',
    team: 'content',
    name: 'Suryakant Thakur',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    photoUrl: '/assets/members/content/card-16.webp',
    instagramUrl:'https://www.instagram.com/suryakant._.31/?hl=en'
  },
  {
    id: 'content-3',
    team: 'content',
    name: ' Harshita Kumari',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-3.webp',
    instagramUrl:'https://www.instagram.com/harshita.has.fun?jplx=MWJmc2trbXo4cXJkMg=='
  },
  {
    id: 'content-4',
    team: 'content',
    name: 'Aditi Jha',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/design/card-3.webp',
    instagramUrl:'https://www.instagram.com/dreamsandfadedsakura?evlk=MXJrZDltaDI2Ymc1ZQ=='
  },
  {
    id: 'content-5',
    team: 'content',
    name: 'Rishika Kumari',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-3-lead.webp',
    instagramUrl:'https://www.instagram.com/rishi.ka29_29?cnvx=aTF4czg2anV5NHh0'
  },
   {
     id: 'content-6',
     team: 'content',
    name: 'Shrestha Sahoo',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-4.webp',
    instagramUrl:'https://www.instagram.com/_shreshyyy_?bqrl=MW84cTF1bzR3OXF2YQ=='
   },
  {
    id: 'content-7',
    team: 'content',
    name: 'Ayush Kumar',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-5.webp',
    instagramUrl:'https://www.instagram.com/ayush_kumar_6480?gwpx=MWozdDQ4bDRxanA3cg=='
  },
  {
    id: 'content-8',
    team: 'content',
    name: 'Pratyush Kumar',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-6.webp',
    instagramUrl:'https://www.instagram.com/_.pratyyushh._?dmpr=MW10aXNhYmczOWs4Mg=='
  },
  {
    id: 'content-9',
    team: 'content',
    name: 'Rhea Soren',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-7.webp',
    instagramUrl:'https://www.instagram.com/high._.kitty_?hvrq=dTM4dzVnM3Z6c3Ru'
  },
  {
    id: 'content-10',
    team: 'content',
    name: 'Abhipsa Singh',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-8.webp',
    instagramUrl:'https://www.instagram.com/adoreavie?jplx=M3NrcDZoYnZtYmd2'
  },
  {
    id: 'content-11',
    team: 'content',
    name: 'Debasrita Sahoo',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-9.webp',
    instagramUrl:'https://www.instagram.com/fwdisha_?avpt=MW4xNm1laTk3ZXJzOA=='
  },
  {
    id: 'content-12',
    team: 'content',
    name: 'Supriya Raj',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-10.webp',
    instagramUrl:'https://www.instagram.com/supushiiii?gwpx=MTR1ZmV3YmI0ZzMxNQ=='
  },
  {
    id: 'content-13',
    team: 'content',
    name: 'Rahul Vishwakarma',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-11.webp',
    instagramUrl:'https://www.instagram.com/ch4toraa?evlk=YzZzZjRxbnBpODlw'
  },
  {
    id: 'content-14',
    team: 'content',
    name: 'Kritika Rout',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-12.webp',
    instagramUrl:'https://www.instagram.com/_kriti.777__?jplx=b2dqenNpcHRyM3Rz'
  },
  {
    id: 'content-15',
    team: 'content',
    name: 'Soumyajeet Padhy',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-13.webp',
    instagramUrl:'https://www.instagram.com/soumyajeet_29?jplx=MXVvcjF0OGx1eWU5ZA=='
  },


  // PR (First 2 cards blank; 9 unique member cards in pt-3..pt-11)
  {
    id: 'pt-1',
    team: 'pt',
    name: 'Anubhav Singh deo ',
    role: 'Lead',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-1.webp',
    instagramUrl:'https://www.instagram.com/a_n_u_b_h_a_v_09?lqvp=MXY2aXAyaDlpNW55cw%3D%3D&utm_source=qr'
  },
  // {
  //   id: 'pt-2',
  //   team: 'pt',
  //   name: 'Member Two',
  //   role: 'Outreach Envoy',
  //   titleBadge: 'Envoys & Heralds',
  // },
  {
    id: 'pt-3',
    team: 'pt',
    name: 'Shivam Kumar',
    role: 'Co-Lead',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-4.webp',
    instagramUrl:'https://www.instagram.com/shivam_mishra_008?dmpr=MXVmdnIxZ204bGl5Nw=='
  },
   {
     id: 'pt-4',
     team: 'pt',
     name: 'Anshu Kumar',
     role: 'Campus Herald',
     titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-6.webp',
    instagramUrl:'https://www.instagram.com/anshhhu_1104/?hl=en'
  },
  {
    id: 'pt-5',
    team: 'pt',
    name: 'Anubhav Parmar',
    role: 'Relations Envoy',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-5.webp',
    instagramUrl:'https://www.instagram.com/parmarrr_1?avpt=MTR4cWNyeXB4dTdvaA=='
  },
  {
    id: 'pt-12',
    team: 'pt',
    name: 'Jay Kumar',
    role: 'Campus Envoy',
    titleBadge: 'Envoys & Heralds',
    photoUrl: '/assets/members/pr/card-14.webp',
    instagramUrl:'https://www.instagram.com/jay_sinngh?evlk=MWQyM2Z1c281bTg5cw%3D%3D&utm_source=qr'
  },
  {
    id: 'pt-6',
    team: 'pt',
    name: 'Akheel Gantayat',
    role: 'Ambassador',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-7.webp',
    instagramUrl:'https://www.instagram.com/akheel07734?bqrl=MWRmZmk2MzlzcGN6ZA=='
  },
  {
    id: 'pt-7',
    team: 'pt',
    name: 'Piu Dutta',
    role: 'Media Liaison',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-8.webp',
    instagramUrl:'https://www.instagram.com/_.shee_serene._?gwpx=MWZibnR1bHp4a2Z2bw=='
  },
  {
    id: 'pt-8',
    team: 'pt',
    name: 'Ashutosh Kumar',
    role: 'Guild Messenger',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-13.webp',
    instagramUrl:'https://www.instagram.com/aashuu.06?evlk=bG92YW9rN3R5YWt2'
  },
  {
    id: 'pt-9',
    team: 'pt',
    name: 'Anushka Kumari',
    role: 'Publicist',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-10.webp',
    instagramUrl:'https://www.instagram.com/a_nushka_02?gwpx=MW92NGwyOGUzbjZkMg=='
  },
  {
    id: 'pt-13',
    team: 'pt',
    name: 'Ujjwal Singh',
    role: 'Event Coordinator',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/pr/card-9.webp',
    instagramUrl:'https://www.instagram.com/ujjwalsingh_3882?bqrl=MTR1N3JodjQzNzBlcw=='
  },

  {
    id: 'pt-10',
    team: 'pt',
    name: 'Niharika Paul',
    role: 'PR Representative',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-11.webp',
    instagramUrl:'https://www.instagram.com/coldcoffeeo.o?fqnt=MWw1NGZ1MW95b2lkNw=='
  },
  {
    id: 'pt-11',
    team: 'pt',
    name: 'Aditi Singh',
    role: 'Outreach Coordinator',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-12.webp',
    instagramUrl:'https://www.instagram.com/_adit_ti12?evlk=MW5yZXJzejhiMnBnNA=='
  },
  

  // Management (1=blue-shirt card, 3-13=image (34)..(44) in order; member 2 removed)
  {
    id: 'management-1',
    team: 'management',
    name: 'N Kranti Kiran',
    role: 'Lead',
    titleBadge: 'Order Stewards',
    photoUrl:'/assets/members/management/card-1.5.webp',
    instagramUrl:'https://www.instagram.com/im_kranti_?evlk=MXhiZXZlam55MG1uMA=='
  },
  {
    id: 'management-3',
    team: 'management',
    name: 'Kumar Pratyush',
    role: 'Co-Lead',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-3.webp',
    instagramUrl:'https://www.instagram.com/ig_kumar_pratyush_1?cnvx=Z2pld3ljYjkxOGQw'
  },
  {
    id: 'management-4',
    team: 'management',
    name: 'Omm Prakash Biswal',
    role: 'Logistics Marshal',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-4.webp',
    instagramUrl:'https://www.instagram.com/omm_himself_/?hl=en'
  },
  {
    id: 'management-5',
    team: 'management',
    name: 'Sristi Kumari',
    role: 'Stage Warden',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-5.webp',
    instagramUrl:'https://www.instagram.com/sristi.srivastava_?dmpr=MWc3Z2JmdHh0YTVjZg=='
  },
  {
    id: 'management-6',
    team: 'management',
    name: 'Shaurya Parashar',
    role: 'Hospitality Steward',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-6.webp',
    instagramUrl:'https://www.instagram.com/slim_shady.gg?gwpx=ZmwxbmgwMWFuc21x'
  },
    {
    id: 'management-11',
    team: 'management',
    name: 'Kriti Verma',
    role: 'Floor Steward',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-11.webp',
    instagramUrl:'https://www.instagram.com/kritiverma.30?evlk=Mjk3b3hjMTN2OXh6'
  },
  {
    id: 'management-7',
    team: 'management',
    name: 'Aasish Ranjan',
    role: 'Schedule Keeper',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-7.webp',
    instagramUrl:'https://www.instagram.com/__akki__07_1?dmpr=dGlsZDViZmg2b2pk'
  },
  {
    id: 'management-8',
    team: 'management',
    name: 'Mahim Kumari',
    role: 'Venue Marshal',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-8.webp',
    instagramUrl:'https://www.instagram.com/mahimk._?avpt=YnVibzZxemFzN3h2'
  },
  {
    id: 'management-9',
    team: 'management',
    name: 'Shrutin Dash',
    role: 'Coordinator',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-9.webp',
    instagramUrl:'https://www.instagram.com/truely.mee?jplx=MXV4cHQ4MDkwN3NjcQ=='
  },
  {
    id: 'management-10',
    team: 'management',
    name: 'Keshav Madhav',
    role: 'Event Coordinator',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-10.webp',
    instagramUrl:'https://www.instagram.com/keshav06._?dmpr=MXBoaTM5aHczMDA3dg=='
  },
  {
    id: 'management-12',
    team: 'management',
    name: 'Anjali Bera',
    role: 'Logistics Aide',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-12.webp',
    instagramUrl:'https://www.instagram.com/anjali_bera008?lqvp=MWN1amJlem9xazhw'
  },
  {
    id: 'management-13',
    team: 'management',
    name: 'Seema kumari',
    role: 'Operations Aide',
    titleBadge: 'Order Stewards',
    cardImageUrl: '/assets/members/management/card-13.webp',
    instagramUrl:''
  },

  // Technical (1=card-2.png, 2=empty, 3=card-3.png)
  {
    id: 'technical-1',
    team: 'technical',
    name: 'Angelina Samantaray',
    role: 'Lead',
    titleBadge: 'Arcane Engineers',
    cardImageUrl: '/assets/members/technical/card-1.webp',
    instagramUrl:'https://www.instagram.com/samantaray_khush_/'
  },
  {
    id: 'technical-2',
    team: 'technical',
    name: 'Vaibhaw  Sagar',
    role: 'Co-Lead',
    titleBadge: 'Arcane Engineers',
    photoUrl:'/assets/members/technical/card-4.webp',
    instagramUrl:'https://www.instagram.com/vaibhawsagar_52?evlk=emY4anQwZDYxdnM3'
  },
  {
    id: 'technical-3',
    team: 'technical',
    name: 'Anshu Kumar',
    role: 'Campus Herald',
    titleBadge: 'Envoys & Heralds',
    cardImageUrl: '/assets/members/pr/card-6.webp',
    instagramUrl:'https://www.instagram.com/anshhhu_1104/?hl=en'

  },

  {
    id: 'technical-4',
    team: 'technical',
    name: 'Satyam Jaiswal',
    role: 'Systems Crafter',
    titleBadge: 'Arcane Engineers',
    cardImageUrl: '/assets/members/technical/card-2.webp',
    instagramUrl:'https://www.instagram.com/satyam_jaiswal_0056?jplx=ZzRjY2R3bm16OGlk'
  },
  // {
  //   id: 'technical-4',
  //   team: 'technical',
  //   name: 'Member Four',
  //   role: 'Stage & AV Tech',
  //   titleBadge: 'Arcane Engineers',
  // },
  {
    id: 'technical-6',
    team: 'technical',
    name: 'Nandini',
    role: 'Sound Wizard',
    titleBadge: 'Arcane Engineers',
    cardImageUrl:'/assets/members/technical/card-3.webp',
    instagramUrl:'https://www.instagram.com/nandini30167?bqrl=MWR0cnVxZzF1NXg3eQ=='
  },

  {
    id: 'technical-5',
    team: 'technical',
    name: 'Shrestha Sahoo',
    role: 'Member',
    titleBadge: 'Chronicle Scribes',
    cardImageUrl: '/assets/members/content/card-4.webp',
    instagramUrl:'https://www.instagram.com/_shreshyyy_?bqrl=MW84cTF1bzR3OXF2YQ=='
  },
  {
    id: 'technical-7',
    team: 'technical',
    name: 'Sumeet Paul',
    role: 'Lighting Artisan',
    titleBadge: 'Arcane Engineers',
    photoUrl: ' ',
    instagramUrl: '',
    shimmer: true,
  },
  // Media and Production (2-5=image (45)..(48) in order; member 1 removed)
  {
    id: 'photography-2',
    team: 'photography',
    name: 'Nikshay Kumar',
    role: 'Portrait Chronicler',
    titleBadge: 'Pensieve Lens',
    cardImageUrl: '/assets/members/media/card-2.webp',
    instagramUrl:'https://www.instagram.com/niikk_._._?knvt=dXR3N2I1dzM0N3d0&utm_source=qr'
  },
  {
    id: 'photography-6',
    team: 'photography',
    name: 'Harsh Kumar',
    role: 'Candid Seeker',
    titleBadge: 'Pensieve Lens',
    photoUrl: '/assets/members/media/card-6.webp',
    instagramUrl:'https://www.instagram.com/harshchauhan.0.7?dmpr=YWFyeXFpd28wbnpx&utm_source=qr'
  },
  {
    id: 'photography-3',
    team: 'photography',
    name: 'Shashank kumar',
    role: 'Event Cinematographer',
    titleBadge: 'Pensieve Lens',
    cardImageUrl: '/assets/members/media/card-3.webp',
    instagramUrl:'https://www.instagram.com/thelastshashank?fqnt=MWI1YmxncDlzNGF5aQ=='
  },
  {
    id: 'photography-4',
    team: 'photography',
    name: 'Nishant Patel',
    role: 'Visual Editor',
    titleBadge: 'Pensieve Lens',
    cardImageUrl: '/assets/members/media/card-4.webp',
    instagramUrl:'https://www.instagram.com/ni5huwu/'
  },
  {
    id: 'photography-5',
    team: 'photography',
    name: 'Shreya Kumari Singh',
    role: 'Reel Director',
    titleBadge: 'Pensieve Lens',
    cardImageUrl: '/assets/members/media/card-5.webp',
    instagramUrl:'https://www.instagram.com/shreyyaa_2601?hvrq=MXZ5OWY4M2Jlc3J3'
  },
  
  {
    id: 'photography-7',
    team: 'photography',
    name: 'Shubhasmruti Nanda',
    role: 'Stage Lens',
    titleBadge: 'Pensieve Lens',
    cardImageUrl: '/assets/members/social-media/card-2.webp',
    instagramUrl:'https://www.instagram.com/subha._smruti?avpt=NDBzd3puNjY0YXZy&utm_source=qr'
  },
  // {
  //   id: 'photography-8',
  //   team: 'photography',
  //   name: 'Member Seven',
  //   role: 'Color Grader',
  //   titleBadge: 'Pensieve Lens',
  // },
  // {
  //   id: 'photography-9',
  //   team: 'photography',
  //   name: 'Member Eight',
  //   role: 'Archive Photographer',
  //   titleBadge: 'Pensieve Lens',
  // },

  // Social Media (2 members)
  {
    id: 'social-1',
    team: 'social-media',
    name: 'Aditi Singh',
    role: 'Lead',
    titleBadge: 'Owl Post',
    cardImageUrl: '/assets/members/social-media/card-1.webp',
    instagramUrl:'https://www.instagram.com/barely_aditi?cnvx=NHlha3ZyaGc1ajk0'
  },
  {
    id: 'social-2',
    team: 'social-media',
    name: 'Subhasmruti Nanda',
    role: 'Reel Conjurer',
    titleBadge: 'Owl Post',
    cardImageUrl: '/assets/members/social-media/card-2.webp',
    instagramUrl:'https://www.instagram.com/subha._smruti?avpt=NDBzd3puNjY0YXZy&utm_source=qr'
  },
  {
    id: 'social-3',
    team: 'social-media',
    name: 'Zaid',
    role: 'Reel Conjurer',
    titleBadge: 'Owl Post',
    photoUrl: '/assets/members/social-media/card-3.webp',
    instagramUrl:'https://www.instagram.com/_zaid.06_?evlk=MWljN25vaWo2ZGowMA=='
  },

];
