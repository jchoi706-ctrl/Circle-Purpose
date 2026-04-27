import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type UserRole = "senior" | "student";
export type FontSizeLevel = "default" | "large" | "largest";

export interface Interest { id: string; label: string; icon: string; category: string; }
export interface Credential { id: string; title: string; org?: string; expiry?: string; }
export interface SessionReview { circleId: string; circleName: string; rating: "great" | "okay" | "notgreat"; comment?: string; timestamp: string; reviewerName: string; }

export interface User {
  id: string; name: string; role: UserRole; bio: string;
  interests: string[]; availability: string[]; languages: string[];
  isStudent: boolean; eduEmail?: string; verified?: boolean;
  joinedCircles: string[]; attendedCircles: string[]; attendancePromptsSeen: string[];
  tooltipsSeen: string[]; lastSeenMessages: Record<string, number>;
  dismissedRecommendations: string[]; credentials: Credential[];
  receivedReviews: SessionReview[]; seniorConfirmationsGiven: Record<string, boolean>;
  fontSizeLevel: FontSizeLevel;
}

export interface Circle {
  id: string; title: string; description: string; activityType: string; tag: string;
  date: string; time: string; duration: number; language: string; location: string;
  isVirtual: boolean; needsVolunteers: boolean; maxParticipants: number;
  currentParticipants: number; volunteerMinimum: number; studentParticipants: number;
  hostId: string; hostName: string; hostRole: UserRole; isGroupSession: boolean;
  participants: string[]; chatMessages: ChatMessage[];
}

export interface ChatMessage { id: string; senderId: string; senderName: string; text: string; timestamp: string; }

export const LANGUAGES = ["English","Spanish","Mandarin","Cantonese","Japanese","Korean","Tagalog","French","Portuguese","Arabic","Hindi","Other"];

export const INTERESTS: Interest[] = [
  // Arts & Crafts
  { id: "painting", label: "Painting & Drawing", icon: "brush", category: "arts" },
  { id: "photography", label: "Photography", icon: "camera", category: "arts" },
  { id: "knitting", label: "Knitting & Crochet", icon: "color-palette", category: "arts" },
  { id: "calligraphy", label: "Calligraphy", icon: "create-outline", category: "arts" },
  // Nature & Outdoors
  { id: "gardening", label: "Gardening", icon: "leaf", category: "nature" },
  { id: "walking", label: "Walking", icon: "footsteps", category: "nature" },
  { id: "birdwatching", label: "Bird Watching", icon: "eye", category: "nature" },
  { id: "hiking", label: "Hiking", icon: "trail-sign-outline", category: "nature" },
  // Fitness & Yoga
  { id: "yoga", label: "Yoga", icon: "body", category: "fitness" },
  { id: "taiChi", label: "Tai Chi", icon: "fitness-outline", category: "fitness" },
  { id: "swimming", label: "Swimming", icon: "water-outline", category: "fitness" },
  { id: "dancing", label: "Dancing", icon: "musical-note-outline", category: "fitness" },
  { id: "meditation", label: "Meditation", icon: "sparkles-outline", category: "fitness" },
  // Music
  { id: "music", label: "Music", icon: "musical-notes", category: "music" },
  { id: "classicalMusic", label: "Classical Music", icon: "musical-notes-outline", category: "music" },
  { id: "jazz", label: "Jazz", icon: "radio-outline", category: "music" },
  { id: "folkMusic", label: "Folk Music", icon: "guitar-outline", category: "music" },
  { id: "singing", label: "Singing & Choir", icon: "mic-outline", category: "music" },
  // Books, Reading & Writing
  { id: "reading", label: "Reading", icon: "book", category: "learning" },
  { id: "history", label: "History", icon: "library", category: "learning" },
  { id: "poetry", label: "Poetry", icon: "book-outline", category: "learning" },
  { id: "memoirWriting", label: "Memoir Writing", icon: "pencil-outline", category: "learning" },
  { id: "theater", label: "Theater & Plays", icon: "ticket-outline", category: "learning" },
  { id: "cinema", label: "Film & Cinema", icon: "film", category: "learning" },
  { id: "localHistory", label: "Local History", icon: "map-outline", category: "learning" },
  // Languages
  { id: "language", label: "Languages", icon: "chatbubbles", category: "learning" },
  // Cooking & Food
  { id: "cooking", label: "Cooking", icon: "restaurant", category: "cooking" },
  { id: "baking", label: "Baking", icon: "cafe-outline", category: "cooking" },
  { id: "teaCulture", label: "Tea Culture", icon: "cafe-outline", category: "cooking" },
  // Social & Conversation
  { id: "chess", label: "Chess", icon: "grid", category: "social" },
  { id: "mahjong", label: "Mahjong", icon: "grid-outline", category: "social" },
  { id: "cardGames", label: "Card Games", icon: "card-outline", category: "social" },
  { id: "crossword", label: "Crossword & Puzzles", icon: "apps-outline", category: "social" },
  { id: "storytelling", label: "Storytelling", icon: "megaphone-outline", category: "social" },
  { id: "travelStories", label: "Travel Stories", icon: "airplane-outline", category: "social" },
  { id: "petCompanionship", label: "Pet Companionship", icon: "paw-outline", category: "social" },
  { id: "movies", label: "Movies", icon: "film", category: "social" },
  { id: "coffeeCulture", label: "Coffee Culture", icon: "cafe-outline", category: "social" },
  // Spiritual & Community
  { id: "buddhistPractice", label: "Buddhist Practice", icon: "flower-outline", category: "fitness" },
  { id: "christianFellowship", label: "Christian Fellowship", icon: "heart-outline", category: "social" },
  { id: "jewishCommunity", label: "Jewish Community", icon: "star-outline", category: "social" },
  { id: "volunteeringTogether", label: "Volunteering Together", icon: "people-outline", category: "social" },
  // Tech Help
  { id: "tech", label: "Tech Help", icon: "phone-portrait", category: "tech" },
];

function mk(id: string, title: string, desc: string, activityType: string, tag: string, date: string, time: string, duration: number, language: string, location: string, isVirtual: boolean, needsVolunteers: boolean, maxP: number, curP: number, volMin: number, studP: number, hostId: string, hostName: string, hostRole: UserRole, isGroup: boolean, msgs: ChatMessage[] = []): Circle {
  return { id, title, description: desc, activityType, tag, date, time, duration, language, location, isVirtual, needsVolunteers, maxParticipants: maxP, currentParticipants: curP, volunteerMinimum: volMin, studentParticipants: studP, hostId, hostName, hostRole, isGroupSession: isGroup, participants: [], chatMessages: msgs };
}

export const SEED_CIRCLES: Circle[] = [
  // ── English — Circles (need volunteers) ──────────────────────────────────
  mk("c1","Morning Watercolor","A gentle weekly session exploring watercolor painting. All skill levels welcome — beginners especially encouraged. We'll paint simple landscapes and florals together.","Painting","arts","2026-05-05","10:00 AM",90,"English","Sunshine Community Center, Room 4",false,true,8,3,2,1,"student1","Maya Chen","student",true,[{id:"m1",senderId:"student1",senderName:"Maya Chen",text:"So excited to paint with everyone! Bring an apron if you have one.",timestamp:"2026-04-18T09:00:00"}]),
  mk("c3","Chess & Checkers Afternoon","Friendly strategy games for all levels. Whether you're a grandmaster or just learning, come for the games and the great company.","Chess","social","2026-05-07","2:00 PM",120,"English","Maple Senior Center, Lounge",false,true,12,7,3,0,"student3","Priya Sharma","student",true),
  mk("c4","Smartphone 101","One-on-one help with your iPhone or Android. Topics include texting, video calls, photos, and apps. Patient, jargon-free guidance at your own pace.","Tech Help","tech","2026-05-08","11:00 AM",60,"English","Virtual (Video Call)",true,true,1,0,1,0,"student4","Alex Kim","student",false),
  mk("c6","Chair Yoga & Stretching","Gentle chair-based yoga designed for seniors. No floor work, no equipment needed. Builds strength, flexibility, and calm — all from a comfortable chair.","Yoga","fitness","2026-05-12","10:00 AM",60,"English","Willow Grove Rec Center",false,true,15,9,2,1,"student6","Jordan Lee","student",true),
  mk("c10","Photography Walk","Take a slow morning walk with a camera or phone and capture beauty. We share photos at the end and celebrate everyone's eye for beauty.","Photography","arts","2026-05-19","9:00 AM",90,"English","Downtown Plaza, Fountain Entrance",false,true,8,2,2,0,"student7","Nadia Osei","student",true),
  mk("c14","Chinese Calligraphy Together","Learn the basics of Chinese brush calligraphy in a relaxed, step-by-step session. Materials provided. Students guide the technique — no experience necessary.","Painting","arts","2026-05-20","2:00 PM",90,"Mandarin","Asian Community Center",false,true,8,3,2,1,"student8","Lily Zhang","student",true),
  mk("c18","Nihongo Practice Hour","Guided Japanese language practice for all levels. Students lead conversation exercises while seniors share stories from their experience with Japanese culture.","Languages","learning","2026-05-21","3:00 PM",60,"Japanese","Virtual (Video Call)",true,true,8,2,2,1,"student9","Kenji Mori","student",true),
  mk("c20","Hangul & K-Culture Chat","Learn to read Hangul and explore Korean culture — food, music, drama. Fun for beginners and heritage speakers. Student volunteers guide the session.","Languages","learning","2026-05-22","4:00 PM",60,"Korean","Virtual (Video Call)",true,true,10,3,2,1,"student10","Soo Park","student",true),
  mk("c22","Filipino Recipe Swap","Cook a traditional Filipino dish together, share family stories, and exchange recipes. Students help with cooking guidance and tech for recording recipes.","Cooking","cooking","2026-05-24","1:00 PM",120,"Tagalog","Fil-Am Community Kitchen",false,true,8,4,2,1,"student11","Maria Santos","student",true),
  mk("c24","Lecture Française","A relaxed French reading circle — we choose short texts and discuss them in French. All levels welcome. Student volunteers support comprehension.","Reading","learning","2026-05-26","3:00 PM",90,"French","Alliance Française Meeting Room",false,true,10,4,2,1,"student12","Camille Dubois","student",true),
  mk("c27","Arabic Calligraphy Circle","Explore the beautiful art of Arabic calligraphy. Step-by-step guidance on the alphabet and basic phrases. Materials provided, no experience needed.","Painting","arts","2026-05-28","2:00 PM",90,"Arabic","Arab Cultural Center",false,true,8,3,2,1,"student13","Layla Hassan","student",true),
  mk("c30","Yoga in Hindi","A gentle yoga and meditation session conducted in Hindi — poses, breathing, and relaxation all explained in Hindi. Welcoming to all levels.","Yoga","fitness","2026-05-30","9:00 AM",60,"Hindi","Virtual (Video Call)",true,true,12,4,2,1,"student14","Ananya Sharma","student",true),
  // ── English — Friends (casual, peer-to-peer) ─────────────────────────────
  mk("cf1","Coffee at Strada","Join neighbors for a relaxed morning coffee at Caffe Strada. No agenda — just good conversation, warm drinks, and a sunny patio. All welcome.","Social","social","2026-05-05","9:30 AM",60,"English","Caffe Strada, Bancroft Way, Berkeley",false,false,8,3,0,0,"senior10","Ruth Kim","senior",true),
  mk("cf2","Walk in Tilden Park","A gentle, unhurried walk through the nature paths at Tilden. We stop often to rest, enjoy the views, and chat. Comfortable shoes recommended.","Walking","nature","2026-05-06","10:00 AM",90,"English","Tilden Park, Nimitz Way Trailhead",false,false,10,5,0,0,"senior11","George Williams","senior",true),
  mk("cf3","Books at Pegasus","Drop by Pegasus Books for an informal book chat. Bring a book you love or just come to browse and talk about what you've been reading lately.","Reading","learning","2026-05-09","2:00 PM",75,"English","Pegasus Books, Shattuck Ave, Berkeley",false,false,8,4,0,0,"senior12","Eleanor Ross","senior",true),
  mk("cf4","Berkeley Bowl Market Stroll","A slow Sunday morning stroll through Berkeley Bowl West. We browse the fresh produce together, swap cooking ideas, and grab a coffee nearby after.","Cooking","cooking","2026-05-10","10:30 AM",60,"English","Berkeley Bowl West, Heinz Ave",false,false,8,3,0,0,"senior13","Dorothy Mills","senior",true),
  mk("cf5","Sunset at Indian Rock","Bring a blanket and sit together at Indian Rock Park for the evening light. Easy climb, beautiful views, and peaceful conversation as the sun goes down.","Walking","nature","2026-05-12","6:45 PM",75,"English","Indian Rock Park, Berkeley",false,false,10,4,0,0,"senior14","Frank Tanaka","senior",true),
  mk("cf6","Garden Chat at UC Botanical","A gentle walk through the UC Botanical Garden. We stop to admire plants, share gardening tips, and enjoy the quiet. Entry is free with senior ID.","Gardening","nature","2026-05-14","10:00 AM",90,"English","UC Botanical Garden, Centennial Dr",false,false,10,3,0,0,"senior15","Helen Yamamoto","senior",true),
  // ── Spanish ──────────────────────────────────────────────────────────────
  mk("c11","Spanish Conversation Hour","A friendly, low-pressure conversation group for Spanish speakers of all levels. We chat about daily life, share stories, and enjoy speaking together.","Languages","learning","2026-05-10","4:00 PM",60,"Spanish","Virtual (Video Call)",true,false,10,4,0,1,"senior2","Elena Garcia","senior",true),
  mk("c12","Tertulia de Cocina Latina","Compartimos recetas favoritas de familia y cocinamos un plato juntos. Esta semana: sopas y guisos de Latinoamérica. Todos los niveles bienvenidos.","Cooking","cooking","2026-05-17","1:00 PM",120,"Spanish","Community Kitchen, Elm Street",false,false,8,4,0,1,"senior16","Carmen Ruiz","senior",true),
  // ── Mandarin ─────────────────────────────────────────────────────────────
  mk("c13","Mandarin Tea & Chat","A relaxed bilingual conversation circle. We sip tea and chat in Mandarin — about culture, daily life, and memories. All levels welcome.","Languages","learning","2026-05-13","3:00 PM",60,"Mandarin","Virtual (Video Call)",true,false,10,4,0,1,"senior5","Wei Zhang","senior",true),
  mk("c13b","Mandarin Tai Chi Morning","Gentle Tai Chi practice with instructions in Mandarin. Suitable for all fitness levels. We meet outdoors when weather permits.","Yoga","fitness","2026-05-20","8:30 AM",60,"Mandarin","OAK Community Center Courtyard",false,false,15,6,0,0,"senior17","Ming Wu","senior",true),
  // ── Cantonese ────────────────────────────────────────────────────────────
  mk("c15","Cantonese Storytelling Circle","Share folk tales, family memories, and proverbs in Cantonese. A warm space for native speakers and learners alike to keep the language alive.","Languages","learning","2026-05-11","2:30 PM",75,"Cantonese","Virtual (Video Call)",true,false,10,5,0,0,"senior18","Betty Lam","senior",true),
  mk("c16","Dim Sum Morning","Meet at a local dim sum restaurant for a leisurely weekend breakfast. We order family-style, catch up in Cantonese, and enjoy the morning together.","Cooking","cooking","2026-05-17","10:00 AM",90,"Cantonese","Jade Garden Restaurant, Oakland",false,false,10,5,0,0,"senior19","Stanley Chan","senior",true),
  // ── Japanese ─────────────────────────────────────────────────────────────
  mk("c17","Japanese Origami & Chat","Fold together and chat in Japanese. We make one new design each session — this week: cranes. Great for beginners, lovely for experienced folders.","Painting","arts","2026-05-15","2:00 PM",75,"Japanese","Japan Society Community Room",false,false,10,3,0,0,"senior20","Yoko Ishida","senior",true),
  mk("c17b","Haiku Writing Circle","Write and share haiku poems in Japanese and English. We walk outside briefly for inspiration, then write together. A gentle, creative afternoon.","Reading","learning","2026-05-22","2:30 PM",60,"Japanese","Virtual (Video Call)",true,false,8,3,0,0,"senior21","Hiroshi Tanaka","senior",true),
  // ── Korean ───────────────────────────────────────────────────────────────
  mk("c19","Korean Cooking Together","Cook a traditional Korean dish together — this week, doenjang jjigae. We chat in Korean and English while cooking. Beginner-friendly recipe.","Cooking","cooking","2026-05-16","1:00 PM",120,"Korean","Korean Community Kitchen, Oakland",false,false,8,4,0,0,"senior22","Sun Lee","senior",true),
  mk("c19b","K-Drama Discussion Group","Discuss the latest K-drama episodes in Korean. Share favorite moments, quote lines, and recommend what to watch next over snacks.","Movies","social","2026-05-23","3:00 PM",75,"Korean","Virtual (Video Call)",true,false,12,5,0,0,"senior23","Mia Choi","senior",true),
  // ── Tagalog ──────────────────────────────────────────────────────────────
  mk("c21","Tagalog Storytelling Circle","Share stories, memories, and folklore in Tagalog. A welcoming space for native speakers and those reconnecting with the language.","Languages","learning","2026-05-18","3:00 PM",75,"Tagalog","Virtual (Video Call)",true,false,10,4,0,0,"senior24","Ligaya Santos","senior",true),
  mk("c21b","Sining ng Pagluluto (Cooking Arts)","Cook a traditional Filipino dish together each week. This session: adobo. We speak in Tagalog and share the stories behind each family recipe.","Cooking","cooking","2026-05-25","1:00 PM",120,"Tagalog","Fil-Am Community Center, Daly City",false,false,8,3,0,0,"senior25","Perla Cruz","senior",true),
  // ── French ───────────────────────────────────────────────────────────────
  mk("c23","French Conversation Café","A welcoming conversation circle in French. We discuss current events, share travel stories, and play word games. All levels welcome.","Languages","learning","2026-05-14","4:00 PM",60,"French","Virtual (Video Call)",true,false,10,4,0,0,"senior26","Isabelle Moreau","senior",true),
  mk("c23b","Cinéma Français","Watch a short French film clip and discuss in French. We focus on the story, characters, and language — not just grammar. Sous-titres disponibles.","Movies","social","2026-05-21","3:00 PM",90,"French","French Consulate Community Room",false,false,12,4,0,0,"senior27","Jean-Pierre Martin","senior",true),
  // ── Portuguese ───────────────────────────────────────────────────────────
  mk("c25","Conversa em Português","Conversation circle for Brazilian and European Portuguese speakers. We share stories, proverbs, and discuss topics from daily life. All are welcome.","Languages","learning","2026-05-19","4:00 PM",60,"Portuguese","Virtual (Video Call)",true,false,10,3,0,0,"senior28","Ana Oliveira","senior",true),
  mk("c26","Brazilian Music & Chat","Listen to classic Brazilian music — bossa nova, samba, MPB — and chat about the songs and memories they bring. A warm, musical afternoon.","Music","music","2026-05-26","2:00 PM",75,"Portuguese","Virtual (Video Call)",true,false,15,5,0,0,"senior29","Roberto Costa","senior",true),
  // ── Arabic ───────────────────────────────────────────────────────────────
  mk("c28","Arabic Conversation Hour","A welcoming space to speak Arabic — Modern Standard and dialects welcome. We tell stories, discuss culture, and keep the language vibrant.","Languages","learning","2026-05-20","5:00 PM",60,"Arabic","Virtual (Video Call)",true,false,10,3,0,0,"senior30","Fatima Al-Amin","senior",true),
  mk("c28b","Arabic Poetry & Tea","Read and discuss classical Arabic poetry over tea. No prior Arabic poetry knowledge needed — just curiosity and appreciation for the language.","Reading","learning","2026-05-27","3:00 PM",75,"Arabic","Arab American Cultural Center",false,false,10,3,0,0,"senior31","Khalid Mansour","senior",true),
  // ── Hindi ────────────────────────────────────────────────────────────────
  mk("c29","Hindi Kahani Circle","Share folk stories, film songs, and poetry in Hindi. A warm gathering for Hindi speakers to keep the language alive through storytelling.","Languages","learning","2026-05-21","4:00 PM",75,"Hindi","Virtual (Video Call)",true,false,10,4,0,0,"senior32","Sunita Patel","senior",true),
  mk("c29b","Bollywood Songs & Chai","Listen to classic Bollywood songs, learn the lyrics, and enjoy chai together. Conducted in Hindi with a warm, nostalgic atmosphere.","Music","music","2026-05-28","2:30 PM",60,"Hindi","Virtual (Video Call)",true,false,15,5,0,0,"senior33","Ravi Kumar","senior",true),

  // ── Circles-tab language circles (needsVolunteers: true) ─────────────────
  mk("cv_es","Spanish Tech Help Session","Get one-on-one help with your smartphone, tablet, or computer — explained in Spanish. Student volunteers guide you step by step at your own pace. No question is too small.","Tech Help","tech","2026-05-08","2:00 PM",75,"Spanish","Centro Latinoamericano, 3315 César Chávez, Oakland",false,true,6,2,2,0,"student15","Sofia Reyes","student",true),
  mk("cv_zh","Mandarin Tea & Conversation","Sip tea and chat in Mandarin about daily life, culture, and memories. Student volunteers join to practice Mandarin and support the conversation. All levels welcome.","Languages","learning","2026-05-09","3:00 PM",60,"Mandarin","Virtual (Video Call)",true,true,10,3,1,0,"student16","Mei Liu","student",true),
  mk("cv_yue","Cantonese Storytelling Hour","Share family stories, proverbs, and folk tales in Cantonese. Student volunteers help record stories and keep the session lively. A warm space for all Cantonese speakers.","Languages","learning","2026-05-13","2:30 PM",75,"Cantonese","Chinatown Community Center, Oakland",false,true,10,3,1,0,"student17","Amy Ng","student",true),
  mk("cv_ja","Japanese Calligraphy Workshop","Learn the art of Japanese brush calligraphy together. Student volunteers guide the technique — this week: writing your name in kanji. Materials provided.","Painting","arts","2026-05-14","1:00 PM",90,"Japanese","Berkeley Japanese Cultural Center, Shattuck Ave",false,true,8,2,2,0,"student18","Yuki Ono","student",true),
  mk("cv_ko","Korean Cooking Together","Cook a traditional Korean dish step by step — this session: japchae. Student volunteers help guide the recipe and share cultural context. Beginner-friendly.","Cooking","cooking","2026-05-15","12:00 PM",120,"Korean","Asian Community Center Kitchen, Oakland",false,true,8,3,2,0,"student19","Ji-won Park","student",true),
  mk("cv_tl","Tagalog Memory Sharing Circle","Share cherished memories, family stories, and Philippine folk tales in Tagalog. Student volunteers help record the stories for families. A warm, meaningful gathering.","Languages","learning","2026-05-16","2:00 PM",75,"Tagalog","Filipino Community Center, Daly City",false,true,10,3,1,0,"student20","Carlo Santos","student",true),
  mk("cv_fr","French Book Discussion","Read and discuss a short French text together — from poetry to news to classic literature. Student volunteers support comprehension and keep the conversation going. All levels welcome.","Reading","learning","2026-05-19","4:00 PM",75,"French","Berkeley Public Library, Claremont Branch",false,true,10,4,1,0,"student21","Marie Dupont","student",true),
  mk("cv_pt","Portuguese Music Afternoon","Listen to classic bossa nova and MPB songs, learn the lyrics, and discuss the stories behind them. Student volunteers lead the music discovery. Uplifting for all.","Music","music","2026-05-20","3:00 PM",75,"Portuguese","Virtual (Video Call)",true,true,12,4,1,0,"student22","Lucas Ferreira","student",true),
  mk("cv_ar","Arabic Poetry Reading","Explore classical and modern Arabic poetry together — we read aloud, discuss meaning, and share what moves us. Student volunteers assist with text and translation context.","Reading","learning","2026-05-21","5:00 PM",75,"Arabic","Arab Cultural Center, San Francisco",false,true,10,3,1,0,"student23","Nour Hassan","student",true),
  mk("cv_hi","Hindi Yoga and Chat","A gentle chair yoga session followed by relaxed conversation — all in Hindi. Student volunteers lead the movement and help with translation. Welcoming for all fitness levels.","Yoga","fitness","2026-05-22","9:00 AM",75,"Hindi","Elmwood Community Rec Center, Berkeley",false,true,12,4,2,0,"student24","Priya Nair","student",true),
];

interface AppContextType {
  user: User | null; circles: Circle[]; isOnboarded: boolean;
  completeOnboarding: (u: User) => Promise<void>;
  joinCircle: (circleId: string) => void; leaveCircle: (circleId: string) => void;
  createCircle: (c: Omit<Circle,"id"|"currentParticipants"|"participants"|"chatMessages"|"studentParticipants">) => void;
  sendMessage: (circleId: string, text: string) => void;
  markAttended: (circleId: string) => void; markAttendanceAnswered: (circleId: string) => void;
  getJoinedCircles: () => Circle[]; canDirectMessage: (circleId: string, otherUserId: string) => boolean;
  markTooltipSeen: (tooltipId: string) => void; hasSeenTooltip: (tooltipId: string) => boolean;
  getPastJoinedCircles: () => Circle[]; markMessagesRead: (circleId: string) => void; getTotalUnread: () => number;
  dismissRecommendation: (circleId: string) => void;
  addCredential: (c: Omit<Credential,"id">) => void; removeCredential: (id: string) => void;
  updateFontSizeLevel: (level: FontSizeLevel) => void; updateLanguages: (langs: string[]) => void;
  submitSessionReview: (circleId: string, rating: SessionReview["rating"], comment?: string) => void;
  getRecommendedCircles: () => Circle[]; getVolunteerHours: () => number;
  getAttendanceHistory: () => { circleId: string; circle: Circle | undefined; date: string; hours: number }[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [circles, setCircles] = useState<Circle[]>(SEED_CIRCLES);
  const [isOnboarded, setIsOnboarded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("circle_user");
        if (stored) {
          const p = JSON.parse(stored);
          if (!p.attendancePromptsSeen) p.attendancePromptsSeen = [];
          if (!p.tooltipsSeen) p.tooltipsSeen = [];
          if (!p.lastSeenMessages) p.lastSeenMessages = {};
          if (!p.dismissedRecommendations) p.dismissedRecommendations = [];
          if (!p.credentials) p.credentials = [];
          if (!p.receivedReviews) p.receivedReviews = [];
          if (!p.seniorConfirmationsGiven) p.seniorConfirmationsGiven = {};
          if (!p.fontSizeLevel) p.fontSizeLevel = "default";
          if (!p.languages) p.languages = ["English"];
          setUser(p); setIsOnboarded(true);
        }
        const storedCircles = await AsyncStorage.getItem("circle_circles");
        if (storedCircles) {
          const parsed: Circle[] = JSON.parse(storedCircles);
          setCircles(parsed.map(c => ({ volunteerMinimum: 0, studentParticipants: 0, duration: 60, language: "English", needsVolunteers: (c.volunteerMinimum ?? 0) > 0, ...c })));
        }
      } catch {}
    })();
  }, []);

  const saveUser = useCallback(async (u: User) => { await AsyncStorage.setItem("circle_user", JSON.stringify(u)); }, []);
  const saveCircles = useCallback(async (c: Circle[]) => { await AsyncStorage.setItem("circle_circles", JSON.stringify(c)); }, []);

  const completeOnboarding = useCallback(async (u: User) => { setUser(u); setIsOnboarded(true); await saveUser(u); }, [saveUser]);

  const joinCircle = useCallback((circleId: string) => {
    if (!user) return;
    const isStudent = user.role === "student";
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, joinedCircles: prev.joinedCircles.includes(circleId) ? prev.joinedCircles : [...prev.joinedCircles, circleId] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
    setCircles((prev) => { const u = prev.map((c) => c.id === circleId ? { ...c, currentParticipants: c.currentParticipants + 1, studentParticipants: isStudent ? c.studentParticipants + 1 : c.studentParticipants, participants: c.participants.includes(user.id) ? c.participants : [...c.participants, user.id] } : c); saveCircles(u); return u; });
  }, [user, saveCircles]);

  const leaveCircle = useCallback((circleId: string) => {
    if (!user) return;
    const isStudent = user.role === "student";
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, joinedCircles: prev.joinedCircles.filter((id) => id !== circleId) }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
    setCircles((prev) => { const u = prev.map((c) => c.id === circleId ? { ...c, currentParticipants: Math.max(0, c.currentParticipants - 1), studentParticipants: isStudent ? Math.max(0, c.studentParticipants - 1) : c.studentParticipants, participants: c.participants.filter((pid) => pid !== user.id) } : c); saveCircles(u); return u; });
  }, [user, saveCircles]);

  const createCircle = useCallback((c: Omit<Circle,"id"|"currentParticipants"|"participants"|"chatMessages"|"studentParticipants">) => {
    if (!user) return;
    const newCircle: Circle = { ...c, id: `c_${Date.now()}`, currentParticipants: 1, studentParticipants: user.role === "student" ? 1 : 0, participants: [user.id], chatMessages: [] };
    setCircles((prev) => { const u = [newCircle, ...prev]; saveCircles(u); return u; });
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, joinedCircles: [...prev.joinedCircles, newCircle.id] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user, saveCircles]);

  const sendMessage = useCallback((circleId: string, text: string) => {
    if (!user) return;
    const msg: ChatMessage = { id: `msg_${Date.now()}`, senderId: user.id, senderName: user.name, text, timestamp: new Date().toISOString() };
    setCircles((prev) => { const u = prev.map((c) => c.id === circleId ? { ...c, chatMessages: [...c.chatMessages, msg] } : c); saveCircles(u); return u; });
  }, [user, saveCircles]);

  const markAttended = useCallback((circleId: string) => {
    if (!user) return;
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, attendedCircles: prev.attendedCircles.includes(circleId) ? prev.attendedCircles : [...prev.attendedCircles, circleId] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user]);

  const markAttendanceAnswered = useCallback((circleId: string) => {
    if (!user) return;
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, attendancePromptsSeen: prev.attendancePromptsSeen.includes(circleId) ? prev.attendancePromptsSeen : [...prev.attendancePromptsSeen, circleId] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user]);

  const markTooltipSeen = useCallback((tooltipId: string) => {
    if (!user) return;
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, tooltipsSeen: prev.tooltipsSeen.includes(tooltipId) ? prev.tooltipsSeen : [...prev.tooltipsSeen, tooltipId] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user]);

  const hasSeenTooltip = useCallback((tooltipId: string) => user?.tooltipsSeen.includes(tooltipId) ?? false, [user]);
  const getJoinedCircles = useCallback(() => !user ? [] : circles.filter((c) => user.joinedCircles.includes(c.id)), [user, circles]);
  const getPastJoinedCircles = useCallback(() => { if (!user) return []; const today = new Date().toISOString().split("T")[0]; return circles.filter((c) => user.joinedCircles.includes(c.id) && c.date < today && !user.attendancePromptsSeen.includes(c.id)); }, [user, circles]);
  const canDirectMessage = useCallback((circleId: string, _: string) => !user ? false : user.attendedCircles.includes(circleId), [user]);

  const markMessagesRead = useCallback((circleId: string) => {
    if (!user) return;
    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return;
    const count = circle.chatMessages.length;
    setUser((prev) => { if (!prev) return prev; const cur = prev.lastSeenMessages[circleId] ?? 0; if (cur >= count) return prev; const u = { ...prev, lastSeenMessages: { ...prev.lastSeenMessages, [circleId]: count } }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user, circles]);

  const getTotalUnread = useCallback(() => { if (!user) return 0; const seen = user.lastSeenMessages ?? {}; return circles.filter((c) => user.joinedCircles.includes(c.id)).reduce((sum, c) => sum + Math.max(0, c.chatMessages.length - (seen[c.id] ?? 0)), 0); }, [user, circles]);
  const dismissRecommendation = useCallback((circleId: string) => { if (!user) return; setUser((prev) => { if (!prev) return prev; const u = { ...prev, dismissedRecommendations: prev.dismissedRecommendations.includes(circleId) ? prev.dismissedRecommendations : [...prev.dismissedRecommendations, circleId] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; }); }, [user]);
  const addCredential = useCallback((c: Omit<Credential,"id">) => { if (!user) return; const nc: Credential = { ...c, id: `cred_${Date.now()}` }; setUser((prev) => { if (!prev) return prev; const u = { ...prev, credentials: [...prev.credentials, nc] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; }); }, [user]);
  const removeCredential = useCallback((id: string) => { if (!user) return; setUser((prev) => { if (!prev) return prev; const u = { ...prev, credentials: prev.credentials.filter((c) => c.id !== id) }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; }); }, [user]);
  const updateFontSizeLevel = useCallback((level: FontSizeLevel) => { if (!user) return; setUser((prev) => { if (!prev) return prev; const u = { ...prev, fontSizeLevel: level }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; }); }, [user]);
  const updateLanguages = useCallback((langs: string[]) => { if (!user) return; setUser((prev) => { if (!prev) return prev; const u = { ...prev, languages: langs }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; }); }, [user]);

  const submitSessionReview = useCallback((circleId: string, rating: SessionReview["rating"], comment?: string) => {
    if (!user) return;
    const circle = circles.find((c) => c.id === circleId);
    const review: SessionReview = { circleId, circleName: circle?.title ?? circleId, rating, comment, timestamp: new Date().toISOString(), reviewerName: user.name };
    setUser((prev) => { if (!prev) return prev; const u = { ...prev, receivedReviews: [...prev.receivedReviews, review] }; AsyncStorage.setItem("circle_user", JSON.stringify(u)); return u; });
  }, [user, circles]);

  const getRecommendedCircles = useCallback(() => {
    if (!user) return [];
    const joined = new Set(user.joinedCircles); const dismissed = new Set(user.dismissedRecommendations);
    return circles.filter((c) => { if (joined.has(c.id) || dismissed.has(c.id)) return false; const cats = user.interests.map((id) => INTERESTS.find((i) => i.id === id)?.category).filter(Boolean); return cats.includes(c.tag); }).slice(0, 6);
  }, [user, circles]);

  const getVolunteerHours = useCallback(() => { if (!user) return 0; return user.attendedCircles.reduce((sum, cid) => { const c = circles.find((x) => x.id === cid); return sum + (c?.duration ?? 60) / 60; }, 0); }, [user, circles]);
  const getAttendanceHistory = useCallback(() => { if (!user) return []; return user.attendedCircles.map((cid) => { const c = circles.find((x) => x.id === cid); return { circleId: cid, circle: c, date: c?.date ?? "", hours: (c?.duration ?? 60) / 60 }; }).sort((a, b) => a.date.localeCompare(b.date)); }, [user, circles]);

  return (
    <AppContext.Provider value={{ user, circles, isOnboarded, completeOnboarding, joinCircle, leaveCircle, createCircle, sendMessage, markAttended, markAttendanceAnswered, getJoinedCircles, canDirectMessage, markTooltipSeen, hasSeenTooltip, getPastJoinedCircles, markMessagesRead, getTotalUnread, dismissRecommendation, addCredential, removeCredential, updateFontSizeLevel, updateLanguages, submitSessionReview, getRecommendedCircles, getVolunteerHours, getAttendanceHistory }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
