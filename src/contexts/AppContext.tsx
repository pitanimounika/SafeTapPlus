import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
}

export interface SosAlert {
  id: string;
  date: string;
  time: string;
  lat: number;
  lng: number;
}

export interface Journey {
  id: string;
  destination: string;
  expectedArrival: string;
  status: "Active" | "Completed";
  createdAt: string;
}

export interface RiskReport {
  id: string;
  location: string;
  issueType: string;
  description: string;
  date: string;
  lat?: number;
  lng?: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  bloodGroup: string;
  gender: string;
  address: string;
  isComplete: boolean;
}

interface AppState {
  isAuthenticated: boolean;
  loading: boolean;
  profile: UserProfile;
  emergencyContacts: EmergencyContact[];
  sosAlerts: SosAlert[];
  journeys: Journey[];
  riskReports: RiskReport[];
}

interface AppContextType extends AppState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  addContact: (contact: Omit<EmergencyContact, "id">) => Promise<void>;
  updateContact: (id: string, contact: Omit<EmergencyContact, "id">) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  addSosAlert: (alert: Omit<SosAlert, "id">) => Promise<void>;
  addJourney: (journey: Omit<Journey, "id" | "createdAt">) => Promise<void>;
  markJourneySafe: (id: string) => Promise<void>;
  addRiskReport: (report: Omit<RiskReport, "id" | "date">) => Promise<void>;
}

const defaultProfile: UserProfile = {
  name: "",
  email: "",
  phone: "",
  bloodGroup: "",
  gender: "",
  address: "",
  isComplete: false,
};

const defaultState: AppState = {
  isAuthenticated: false,
  loading: true,
  profile: defaultProfile,
  emergencyContacts: [],
  sosAlerts: [],
  journeys: [],
  riskReports: [],
};

const AppContext = createContext<AppContextType | null>(null);

async function loadUserData(uid: string): Promise<Partial<AppState>> {
  const [profileSnap, contactsSnap, alertsSnap, journeysSnap, reportsSnap] =
    await Promise.all([
      getDoc(doc(db, "users", uid)),
      getDocs(query(collection(db, "contacts"), where("userId", "==", uid))),
      getDocs(query(collection(db, "alerts"), where("userId", "==", uid))),
      getDocs(query(collection(db, "journeys"), where("userId", "==", uid))),
      getDocs(query(collection(db, "riskReports"), where("userId", "==", uid))),
    ]);

  const profile: UserProfile = profileSnap.exists()
    ? (profileSnap.data() as UserProfile)
    : defaultProfile;

  const emergencyContacts: EmergencyContact[] = contactsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<EmergencyContact, "id">),
  }));

  const byCreatedAtDesc = (a: { createdAt?: string }, b: { createdAt?: string }) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

  const sosAlerts: SosAlert[] = alertsSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<SosAlert, "id"> & { createdAt?: string }) }))
    .sort(byCreatedAtDesc);

  const journeys: Journey[] = journeysSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Journey, "id">) }))
    .sort(byCreatedAtDesc);

  const riskReports: RiskReport[] = reportsSnap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<RiskReport, "id"> & { createdAt?: string }) }))
    .sort(byCreatedAtDesc);

  return { profile, emergencyContacts, sosAlerts, journeys, riskReports };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        const data = await loadUserData(user.uid);
        setState((s) => ({
          ...s,
          ...data,
          isAuthenticated: true,
          loading: false,
        }));
      } else {
        setFirebaseUser(null);
        setState({ ...defaultState, loading: false });
      }
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    phone: string
  ) => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    const profile: UserProfile = {
      ...defaultProfile,
      name,
      email,
      phone,
    };
    await setDoc(doc(db, "users", user.uid), profile);
    setState((s) => ({ ...s, profile }));
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!firebaseUser) return;
    const next = { ...state.profile, ...updates };
    const isComplete = !!(
      next.name &&
      next.phone &&
      next.bloodGroup &&
      next.gender &&
      next.address
    );
    const merged = { ...next, isComplete };
    await setDoc(doc(db, "users", firebaseUser.uid), merged);
    setState((s) => ({ ...s, profile: merged }));
  };

  const addContact = async (contact: Omit<EmergencyContact, "id">) => {
    if (!firebaseUser) return;
    const ref = await addDoc(collection(db, "contacts"), {
      ...contact,
      userId: firebaseUser.uid,
    });
    setState((s) => ({
      ...s,
      emergencyContacts: [
        ...s.emergencyContacts,
        { ...contact, id: ref.id },
      ],
    }));
  };

  const updateContact = async (
    id: string,
    contact: Omit<EmergencyContact, "id">
  ) => {
    if (!firebaseUser) return;
    await updateDoc(doc(db, "contacts", id), { ...contact });
    setState((s) => ({
      ...s,
      emergencyContacts: s.emergencyContacts.map((c) =>
        c.id === id ? { ...contact, id } : c
      ),
    }));
  };

  const deleteContact = async (id: string) => {
    if (!firebaseUser) return;
    await deleteDoc(doc(db, "contacts", id));
    setState((s) => ({
      ...s,
      emergencyContacts: s.emergencyContacts.filter((c) => c.id !== id),
    }));
  };

  const addSosAlert = async (alert: Omit<SosAlert, "id">) => {
    if (!firebaseUser) return;
    const ref = await addDoc(collection(db, "alerts"), {
      ...alert,
      userId: firebaseUser.uid,
      createdAt: new Date().toISOString(),
    });
    setState((s) => ({
      ...s,
      sosAlerts: [{ ...alert, id: ref.id }, ...s.sosAlerts],
    }));
  };

  const addJourney = async (journey: Omit<Journey, "id" | "createdAt">) => {
    if (!firebaseUser) return;
    const createdAt = new Date().toISOString();
    const ref = await addDoc(collection(db, "journeys"), {
      ...journey,
      userId: firebaseUser.uid,
      createdAt,
    });
    setState((s) => ({
      ...s,
      journeys: [
        { ...journey, id: ref.id, createdAt },
        ...s.journeys,
      ],
    }));
  };

  const markJourneySafe = async (id: string) => {
    if (!firebaseUser) return;
    await updateDoc(doc(db, "journeys", id), { status: "Completed" });
    setState((s) => ({
      ...s,
      journeys: s.journeys.map((j) =>
        j.id === id ? { ...j, status: "Completed" as const } : j
      ),
    }));
  };

  const addRiskReport = async (report: Omit<RiskReport, "id" | "date">) => {
    if (!firebaseUser) return;
    const date = new Date().toLocaleDateString();
    const ref = await addDoc(collection(db, "riskReports"), {
      ...report,
      date,
      userId: firebaseUser.uid,
      createdAt: new Date().toISOString(),
    });
    setState((s) => ({
      ...s,
      riskReports: [{ ...report, id: ref.id, date }, ...s.riskReports],
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateProfile,
        addContact,
        updateContact,
        deleteContact,
        addSosAlert,
        addJourney,
        markJourneySafe,
        addRiskReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
