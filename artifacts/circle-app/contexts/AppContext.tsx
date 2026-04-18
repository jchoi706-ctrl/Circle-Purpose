import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type UserRole = "senior" | "student";

export interface Interest {
  id: string;
  label: string;
  icon: string;
  category: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  bio: string;
  interests: string[];
  availability: string[];
  isStudent: boolean;
  eduEmail?: string;
  verified?: boolean;
  joinedCircles: string[];
  attendedCircles: string[];
  attendancePromptsSeen: string[];
  tooltipsSeen: string[];
  lastSeenMessages: Record<string, number>;
}

export interface Circle {
  id: string;
  title: string;
  description: string;
  activityType: string;
  tag: string;
  date: string;
  time: string;
  location: string;
  isVirtual: boolean;
  maxParticipants: number;
  currentParticipants: number;
  volunteerMinimum: number;
  studentParticipants: number;
  hostId: string;
  hostName: string;
  hostRole: UserRole;
  isGroupSession: boolean;
  participants: string[];
  chatMessages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export const INTERESTS: Interest[] = [
  { id: "painting", label: "Painting", icon: "brush", category: "arts" },
  { id: "gardening", label: "Gardening", icon: "leaf", category: "nature" },
  { id: "walking", label: "Walking", icon: "footsteps", category: "fitness" },
  { id: "reading", label: "Reading", icon: "book", category: "learning" },
  { id: "cooking", label: "Cooking", icon: "restaurant", category: "cooking" },
  { id: "music", label: "Music", icon: "musical-notes", category: "music" },
  { id: "chess", label: "Chess", icon: "grid", category: "social" },
  { id: "yoga", label: "Yoga", icon: "body", category: "fitness" },
  { id: "photography", label: "Photography", icon: "camera", category: "arts" },
  { id: "tech", label: "Tech Help", icon: "phone-portrait", category: "tech" },
  { id: "history", label: "History", icon: "library", category: "learning" },
  { id: "birdwatching", label: "Bird Watching", icon: "eye", category: "nature" },
  { id: "knitting", label: "Knitting", icon: "color-palette", category: "arts" },
  { id: "movies", label: "Movies", icon: "film", category: "social" },
  { id: "language", label: "Languages", icon: "chatbubbles", category: "learning" },
];

export const SEED_CIRCLES: Circle[] = [
  {
    id: "c1",
    title: "Morning Watercolor",
    description: "A gentle weekly session exploring watercolor painting. All skill levels welcome — beginners especially encouraged. We'll paint simple landscapes and florals together.",
    activityType: "Painting",
    tag: "arts",
    date: "2026-04-22",
    time: "10:00 AM",
    location: "Sunshine Community Center, Room 4",
    isVirtual: false,
    maxParticipants: 8,
    currentParticipants: 3,
    volunteerMinimum: 2,
    studentParticipants: 1,
    hostId: "student1",
    hostName: "Maya Chen",
    hostRole: "student",
    isGroupSession: true,
    participants: ["user1", "user2", "user3"],
    chatMessages: [
      { id: "m1", senderId: "student1", senderName: "Maya Chen", text: "So excited to paint with everyone! Bring an apron if you have one.", timestamp: "2026-04-18T09:00:00" },
    ],
  },
  {
    id: "c2",
    title: "Garden Strollers",
    description: "Easy-paced group walk through Riverside Park's community gardens. We stop often, share gardening tips, and enjoy the fresh air together.",
    activityType: "Walking",
    tag: "nature",
    date: "2026-04-23",
    time: "9:30 AM",
    location: "Riverside Park, Main Entrance",
    isVirtual: false,
    maxParticipants: 10,
    currentParticipants: 5,
    volunteerMinimum: 1,
    studentParticipants: 1,
    hostId: "student2",
    hostName: "James Rivera",
    hostRole: "student",
    isGroupSession: true,
    participants: ["user4", "user5", "user6", "user7", "user8"],
    chatMessages: [],
  },
  {
    id: "c3",
    title: "Chess & Checkers Afternoon",
    description: "Friendly strategy games for all levels. Whether you're a grandmaster or just learning, come for the games and the great company.",
    activityType: "Chess",
    tag: "social",
    date: "2026-04-24",
    time: "2:00 PM",
    location: "Maple Senior Center, Lounge",
    isVirtual: false,
    maxParticipants: 12,
    currentParticipants: 7,
    volunteerMinimum: 3,
    studentParticipants: 0,
    hostId: "student3",
    hostName: "Priya Sharma",
    hostRole: "student",
    isGroupSession: true,
    participants: [],
    chatMessages: [],
  },
  {
    id: "c4",
    title: "Smartphone 101",
    description: "One-on-one help with your iPhone or Android. Topics include texting, video calls, photos, and apps. Patient, jargon-free guidance at your own pace.",
    activityType: "Tech Help",
    tag: "tech",
    date: "2026-04-25",
    time: "11:00 AM",
    location: "Virtual (Video Call)",
    isVirtual: true,
    maxParticipants: 1,
    currentParticipants: 0,
    volunteerMinimum: 1,
    studentParticipants: 0,
    hostId: "student4",
    hostName: "Alex Kim",
    hostRole: "student",
    isGroupSession: false,
    participants: [],
    chatMessages: [],
  },
  {
    id: "c5",
    title: "Book Club: Memoirs",
    description: "Monthly book discussion focused on memoirs and life stories. April's book: 'When Breath Becomes Air.' No pressure if you haven't finished — all thoughts welcome.",
    activityType: "Reading",
    tag: "learning",
    date: "2026-04-26",
    time: "3:00 PM",
    location: "Oak Street Library, Reading Room",
    isVirtual: false,
    maxParticipants: 10,
    currentParticipants: 6,
    volunteerMinimum: 0,
    studentParticipants: 2,
    hostId: "student5",
    hostName: "Sofia Martínez",
    hostRole: "student",
    isGroupSession: true,
    participants: [],
    chatMessages: [],
  },
  {
    id: "c6",
    title: "Chair Yoga & Stretching",
    description: "Gentle chair-based yoga designed for seniors. No floor work, no equipment needed. Builds strength, flexibility, and calm — all from a comfortable chair.",
    activityType: "Yoga",
    tag: "fitness",
    date: "2026-04-28",
    time: "10:00 AM",
    location: "Willow Grove Rec Center",
    isVirtual: false,
    maxParticipants: 15,
    currentParticipants: 9,
    volunteerMinimum: 2,
    studentParticipants: 1,
    hostId: "student6",
    hostName: "Jordan Lee",
    hostRole: "student",
    isGroupSession: true,
    participants: [],
    chatMessages: [],
  },
  {
    id: "c7",
    title: "Family Recipe Swap",
    description: "Share a favorite family recipe and the story behind it. We'll cook one dish together each session. This week: comfort soups from around the world.",
    activityType: "Cooking",
    tag: "cooking",
    date: "2026-04-29",
    time: "1:00 PM",
    location: "Community Kitchen, Elm Street",
    isVirtual: false,
    maxParticipants: 8,
    currentParticipants: 4,
    volunteerMinimum: 0,
    studentParticipants: 1,
    hostId: "student7",
    hostName: "Nadia Osei",
    hostRole: "student",
    isGroupSession: true,
    participants: [],
    chatMessages: [],
  },
  {
    id: "c8",
    title: "Evening Music Listening",
    description: "Sit back, relax, and enjoy a curated playlist together. Each week we explore a different era or genre — jazz, classical, folk, and more. Share your memories and favorites.",
    activityType: "Music",
    tag: "music",
    date: "2026-04-30",
    time: "6:30 PM",
    location: "Virtual (Video Call)",
    isVirtual: true,
    maxParticipants: 20,
    currentParticipants: 8,
    volunteerMinimum: 1,
    studentParticipants: 0,
    hostId: "student8",
    hostName: "Liam Thompson",
    hostRole: "student",
    isGroupSession: true,
    participants: [],
    chatMessages: [],
  },
];

interface AppContextType {
  user: User | null;
  circles: Circle[];
  isOnboarded: boolean;
  completeOnboarding: (u: User) => Promise<void>;
  joinCircle: (circleId: string) => void;
  leaveCircle: (circleId: string) => void;
  createCircle: (c: Omit<Circle, "id" | "currentParticipants" | "participants" | "chatMessages" | "studentParticipants">) => void;
  sendMessage: (circleId: string, text: string) => void;
  markAttended: (circleId: string) => void;
  markAttendanceAnswered: (circleId: string) => void;
  getJoinedCircles: () => Circle[];
  canDirectMessage: (circleId: string, otherUserId: string) => boolean;
  markTooltipSeen: (tooltipId: string) => void;
  hasSeenTooltip: (tooltipId: string) => boolean;
  getPastJoinedCircles: () => Circle[];
  markMessagesRead: (circleId: string) => void;
  getTotalUnread: () => number;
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
          const parsed = JSON.parse(stored);
          // Migrate older users missing new fields
          if (!parsed.attendancePromptsSeen) parsed.attendancePromptsSeen = [];
          if (!parsed.tooltipsSeen) parsed.tooltipsSeen = [];
          if (!parsed.lastSeenMessages) parsed.lastSeenMessages = {};
          setUser(parsed);
          setIsOnboarded(true);
        }
        const storedCircles = await AsyncStorage.getItem("circle_circles");
        if (storedCircles) {
          const parsed: Circle[] = JSON.parse(storedCircles);
          // Migrate older circles missing new fields
          setCircles(parsed.map(c => ({
            volunteerMinimum: 0,
            studentParticipants: 0,
            ...c,
          })));
        }
      } catch {}
    })();
  }, []);

  const saveCircles = useCallback(async (c: Circle[]) => {
    await AsyncStorage.setItem("circle_circles", JSON.stringify(c));
  }, []);

  const completeOnboarding = useCallback(async (u: User) => {
    setUser(u);
    setIsOnboarded(true);
    await AsyncStorage.setItem("circle_user", JSON.stringify(u));
  }, []);

  const joinCircle = useCallback((circleId: string) => {
    if (!user) return;
    const isStudent = user.role === "student";
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        joinedCircles: prev.joinedCircles.includes(circleId)
          ? prev.joinedCircles
          : [...prev.joinedCircles, circleId],
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
    setCircles((prev) => {
      const updated = prev.map((c) =>
        c.id === circleId
          ? {
              ...c,
              currentParticipants: c.currentParticipants + 1,
              studentParticipants: isStudent ? c.studentParticipants + 1 : c.studentParticipants,
              participants: c.participants.includes(user.id)
                ? c.participants
                : [...c.participants, user.id],
            }
          : c,
      );
      saveCircles(updated);
      return updated;
    });
  }, [user, saveCircles]);

  const leaveCircle = useCallback((circleId: string) => {
    if (!user) return;
    const isStudent = user.role === "student";
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        joinedCircles: prev.joinedCircles.filter((id) => id !== circleId),
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
    setCircles((prev) => {
      const updated = prev.map((c) =>
        c.id === circleId
          ? {
              ...c,
              currentParticipants: Math.max(0, c.currentParticipants - 1),
              studentParticipants: isStudent ? Math.max(0, c.studentParticipants - 1) : c.studentParticipants,
              participants: c.participants.filter((pid) => pid !== user.id),
            }
          : c,
      );
      saveCircles(updated);
      return updated;
    });
  }, [user, saveCircles]);

  const createCircle = useCallback((c: Omit<Circle, "id" | "currentParticipants" | "participants" | "chatMessages" | "studentParticipants">) => {
    if (!user) return;
    const newCircle: Circle = {
      ...c,
      id: `c_${Date.now()}`,
      currentParticipants: 1,
      studentParticipants: user.role === "student" ? 1 : 0,
      participants: [user.id],
      chatMessages: [],
    };
    setCircles((prev) => {
      const updated = [newCircle, ...prev];
      saveCircles(updated);
      return updated;
    });
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        joinedCircles: [...prev.joinedCircles, newCircle.id],
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
  }, [user, saveCircles]);

  const sendMessage = useCallback((circleId: string, text: string) => {
    if (!user) return;
    const msg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      text,
      timestamp: new Date().toISOString(),
    };
    setCircles((prev) => {
      const updated = prev.map((c) =>
        c.id === circleId
          ? { ...c, chatMessages: [...c.chatMessages, msg] }
          : c,
      );
      saveCircles(updated);
      return updated;
    });
  }, [user, saveCircles]);

  const markAttended = useCallback((circleId: string) => {
    if (!user) return;
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        attendedCircles: prev.attendedCircles.includes(circleId)
          ? prev.attendedCircles
          : [...prev.attendedCircles, circleId],
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
  }, [user]);

  const markAttendanceAnswered = useCallback((circleId: string) => {
    if (!user) return;
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        attendancePromptsSeen: prev.attendancePromptsSeen.includes(circleId)
          ? prev.attendancePromptsSeen
          : [...prev.attendancePromptsSeen, circleId],
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
  }, [user]);

  const markTooltipSeen = useCallback((tooltipId: string) => {
    if (!user) return;
    setUser((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        tooltipsSeen: prev.tooltipsSeen.includes(tooltipId)
          ? prev.tooltipsSeen
          : [...prev.tooltipsSeen, tooltipId],
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
  }, [user]);

  const hasSeenTooltip = useCallback((tooltipId: string) => {
    return user?.tooltipsSeen.includes(tooltipId) ?? false;
  }, [user]);

  const getJoinedCircles = useCallback(() => {
    if (!user) return [];
    return circles.filter((c) => user.joinedCircles.includes(c.id));
  }, [user, circles]);

  const getPastJoinedCircles = useCallback(() => {
    if (!user) return [];
    const today = new Date().toISOString().split("T")[0];
    return circles.filter(
      (c) => user.joinedCircles.includes(c.id) && c.date < today && !user.attendancePromptsSeen.includes(c.id),
    );
  }, [user, circles]);

  const canDirectMessage = useCallback(
    (circleId: string, _otherUserId: string) => {
      if (!user) return false;
      return user.attendedCircles.includes(circleId);
    },
    [user],
  );

  const markMessagesRead = useCallback((circleId: string) => {
    if (!user) return;
    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return;
    const count = circle.chatMessages.length;
    setUser((prev) => {
      if (!prev) return prev;
      const current = prev.lastSeenMessages[circleId] ?? 0;
      if (current >= count) return prev; // nothing new
      const updated = {
        ...prev,
        lastSeenMessages: { ...prev.lastSeenMessages, [circleId]: count },
      };
      AsyncStorage.setItem("circle_user", JSON.stringify(updated));
      return updated;
    });
  }, [user, circles]);

  const getTotalUnread = useCallback(() => {
    if (!user) return 0;
    const lastSeen = user.lastSeenMessages ?? {};
    return circles
      .filter((c) => user.joinedCircles.includes(c.id))
      .reduce((sum, c) => {
        const seen = lastSeen[c.id] ?? 0;
        return sum + Math.max(0, c.chatMessages.length - seen);
      }, 0);
  }, [user, circles]);

  return (
    <AppContext.Provider
      value={{
        user,
        circles,
        isOnboarded,
        completeOnboarding,
        joinCircle,
        leaveCircle,
        createCircle,
        sendMessage,
        markAttended,
        markAttendanceAnswered,
        getJoinedCircles,
        canDirectMessage,
        markTooltipSeen,
        hasSeenTooltip,
        getPastJoinedCircles,
        markMessagesRead,
        getTotalUnread,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
