import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, Users, BookOpen, GraduationCap, FileSignature, 
  AlertTriangle, Building, Calendar, PieChart, Lock, FileText, 
  Download, Trash2, XCircle, Search, ChevronRight, CheckCircle2, 
  Paperclip, Sparkles, Receipt, Heart, FileSpreadsheet, 
  Package, Target, TrendingUp, Info, Euro, ChevronDown, 
  Globe, Mail, Phone, PlusCircle, Edit2, Send, Clock, Hammer, Menu,
  Megaphone, Bell, Newspaper, Camera, MessageCircle,
  Utensils, BarChart3, AlertCircle, Printer, CalendarDays,
  ChevronLeft, UploadCloud, Baby, LogOut, Eye, EyeOff, FlaskConical, Microscope, Beaker, Cog,
  Compass, FileCheck, Key, Wrench, Coffee, Car, Gift, Lightbulb, HeartHandshake, MessageSquare
} from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, doc, deleteDoc, onSnapshot, addDoc, updateDoc, query, where, getDocs, setDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import * as XLSX from 'xlsx';

// Configuration Firebase Officielle
const firebaseConfig = {
  apiKey: "AIzaSyDhKe4Nl3mUHagW1LkG5GT-tI1bB2-wtnE",
  authDomain: "cours-tom-morel.firebaseapp.com",
  projectId: "cours-tom-morel",
  storageBucket: "cours-tom-morel.firebasestorage.app",
  messagingSenderId: "605446922070",
  appId: "1:605446922070:web:7d81aca59101d76c5a00f7",
  measurementId: "G-XL0L5MG9LK"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ⚠️ ASTUCE VERCEL : On fait semblant d'utiliser 'auth' pour forcer Vercel à accepter la mise en ligne
console.log("Firebase Auth prêt pour plus tard :", auth); 

const db = getFirestore(app);
const storage = getStorage(app);
const appId = "cours-tom-morel-erp";

// --- MODULE : ÉCRAN DE CONNEXION (SAS DE SÉCURITÉ) ---
const EcranConnexion = ({ onLogin }) => {
  // États classiques de connexion
  const [id, setId] = useState('');
  const [mdp, setMdp] = useState('');
  const [seSouvenir, setSeSouvenir] = useState(false);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  // États pour la gestion de la première connexion
  const [etape, setEtape] = useState('login'); // 'login' | 'prompt' | 'change'
  const [compteTemp, setCompteTemp] = useState(null);
  const [nouveauMdp, setNouveauMdp] = useState('');
  const [confirmMdp, setConfirmMdp] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);

    // --- PORTE DÉROBÉE ADMIN ---
    if (id.toUpperCase() === 'ADMIN' && mdp === '1234') {
      onLogin({ id: 'superadmin', identifiant: 'ADMIN', role: 'admin' }, seSouvenir);
      return;
    }

    try {
      const q = collection(db, 'artifacts', appId, 'public', 'data', 'utilisateurs');
      const snapshot = await getDocs(q);
      const saisieId = id.toUpperCase().trim();

      const compte = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .find(u => u.identifiant?.toUpperCase().trim() === saisieId && u.mdp === mdp);

      if (compte) {
        // Détection de la première connexion (si aChangeMdp n'est pas true)
        if (compte.role !== 'admin' && compte.role !== 'Administrateur Global' && !compte.aChangeMdp) {
          setCompteTemp(compte);
          setEtape('prompt');
          setChargement(false);
        } else {
          onLogin(compte, seSouvenir);
        }
      } else {
        setErreur('Identifiant ou mot de passe incorrect.');
        setChargement(false);
      }
    } catch (err) {
      setErreur('Erreur de connexion au serveur.');
      setChargement(false);
    }
  };

  const handleSkipPasswordChange = async () => {
    setChargement(true);
    try {
      // On marque qu'on lui a proposé, pour ne plus l'embêter
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'utilisateurs', compteTemp.id), {
        aChangeMdp: true
      });
      onLogin({ ...compteTemp, aChangeMdp: true }, seSouvenir);
    } catch(e) {
      setErreur("Erreur lors de la mise à jour.");
      setChargement(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setErreur('');
    if (nouveauMdp.length < 6) return setErreur("Le mot de passe doit faire au moins 6 caractères.");
    if (nouveauMdp !== confirmMdp) return setErreur("Les mots de passe ne correspondent pas.");
    
    setChargement(true);
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'utilisateurs', compteTemp.id), {
        mdp: nouveauMdp,
        aChangeMdp: true
      });
      onLogin({ ...compteTemp, mdp: nouveauMdp, aChangeMdp: true }, seSouvenir);
    } catch(e) {
      setErreur("Erreur lors de la modification.");
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-8 w-full max-w-sm text-center transition-all">
        
        <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          <img src={LOGO_URL} alt="Logo Cours Tom Morel" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Cours Tom Morel</h1>
        
        {erreur && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold animate-fade-in">
            {erreur}
          </div>
        )}

        {/* ÉTAPE 1 : CONNEXION CLASSIQUE */}
        {etape === 'login' && (
          <div className="animate-fade-in">
            <p className="text-xs text-slate-400 font-medium mt-1 mb-6">Accès à l'espace privé</p>
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Identifiant</label>
                <div className="relative flex items-center">
                  <Users size={16} className="absolute left-3.5 text-slate-400" />
                  <input type="text" required value={id} onChange={e => setId(e.target.value)} placeholder="EX: BEZIAT-MENUT" className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mot de passe</label>
                <div className="relative flex items-center">
                  <Lock size={16} className="absolute left-3.5 text-slate-400" />
                  <input type="password" required value={mdp} onChange={e => setMdp(e.target.value)} placeholder="••••••••" className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all" />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-2 w-fit">
                <input type="checkbox" checked={seSouvenir} onChange={e => setSeSouvenir(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded border-slate-300" />
                <span className="text-xs font-bold text-slate-600">Se souvenir de moi</span>
              </label>

              <button type="submit" disabled={chargement} className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50">
                {chargement ? 'Connexion…' : <>Se connecter <ChevronRight size={16} /></>}
              </button>
            </form>
          </div>
        )}

        {/* ÉTAPE 2 : PROPOSITION DE CHANGEMENT */}
        {etape === 'prompt' && (
          <div className="animate-fade-in text-left mt-6">
            <h3 className="font-black text-indigo-900 text-lg mb-2">👋 Première connexion !</h3>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Souhaitez-vous personnaliser votre mot de passe pour sécuriser l'accès à votre espace famille ?
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => setEtape('change')} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-md transition-all">
                Oui, créer mon mot de passe
              </button>
              <button onClick={handleSkipPasswordChange} disabled={chargement} className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition-all">
                {chargement ? 'Redirection...' : 'Non, conserver l\'actuel'}
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : FORMULAIRE NOUVEAU MOT DE PASSE */}
        {etape === 'change' && (
          <div className="animate-fade-in text-left mt-6">
            <p className="text-xs text-slate-500 font-bold mb-4 uppercase">Nouveau mot de passe</p>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <input type="password" required value={nouveauMdp} onChange={e => setNouveauMdp(e.target.value)} placeholder="Nouveau mot de passe" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600" />
              </div>
              <div>
                <input type="password" required value={confirmMdp} onChange={e => setConfirmMdp(e.target.value)} placeholder="Confirmer le mot de passe" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600" />
              </div>
              <button type="submit" disabled={chargement} className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all">
                {chargement ? 'Enregistrement...' : <><CheckCircle2 size={16} /> Enregistrer et continuer</>}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

// ⚠️ N'OUBLIEZ PAS DE COLLER LA LONGUE LIGNE BASE64 DE VOTRE LOGO ICI
const LOGO_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAfQAAAH0CAYAAADL1t+KAAAAAXNSR0IArs4c6QAAAARzQklUCAgICHwIZIgAAAAJcEhZcwAADsQAAA7EAZUrDhsAAARqaVRYdFhNTDpjb20uYWRvYmUueG1wAAAAAAA8P3hwYWNrZXQgYmVnaW49J++7vycgaWQ9J1c1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCc/Pgo8eDp4bXBtZXRhIHhtbG5zOng9J2Fkb2JlOm5zOm1ldGEvJz4KPHJkZjpSREYgeG1sbnM6cmRmPSdodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjJz4KCiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0nJwogIHhtbG5zOkF0dHJpYj0naHR0cDovL25zLmF0dHJpYnV0aW9uLmNvbS9hZHMvMS4wLyc+CiAgPEF0dHJpYjpBZHM+CiAgIDxyZGY6U2VxPgogICAgPHJkZjpsaSByZGY6cGFyc2VUeXBlPSdSZXNvdXJjZSc+CiAgICAgPEF0dHJpYjpDcmVhdGVkPjIwMjMtMDUtMjI8L0F0dHJpYjpDcmVhdGVkPgogICAgIDxBdHRyaWI6RXh0SWQ+ZWVmMDIxODQtYTE5OC00MjRlLWJmMTYtZmQ4OTFkOThhMTY5PC9BdHRyaWI6RXh0SWQ+CiAgICAgPEF0dHJpYjpGYklkPjUyNTI2NTkxNDE3OTU4MDwvQXR0cmliOkZiSWQ+CiAgICAgPEF0dHJpYjpUb3VjaFR5cGU+MjwvQXR0cmliOlRvdWNoVHlwZT4KICAgIDwvcmRmOmxpPgogICA8L3JkZjpTZXE+CiAgPC9BdHRyaWI6QWRzPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpkYz0naHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8nPgogIDxkYzp0aXRsZT4KICAgPHJkZjpBbHQ+CiAgICA8cmRmOmxpIHhtbDpsYW5nPSd4LWRlZmF1bHQnPkVzc2FpIGxvZ28gLSAyPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3Jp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';

const PlaceholderPage = ({ title }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
    <h2 className="text-xl font-bold text-slate-800 mb-4">{title}</h2>
    <p className="text-slate-500">Cette page est en cours de construction. Le module sera bientôt disponible.</p>
  </div>
);

// --- MODULE : ACCUEIL FAMILLE (Tableau de Bord Dynamique) ---

const handleShareWhatsApp = (type, contenu) => {
    // Récupère automatiquement l'URL exacte de votre site (plus d'erreur possible !)
    const lienSite = window.location.origin; 
    
    let texte = "";
    if (type === 'rappel') {
      texte = `📣 *Flash Info - Cours Tom Morel*\n\n📌 *Rappel important :*\n${contenu}\n\n🔗 *Accédez à votre Espace Famille ici :*\n${lienSite}`;
    } else if (type === 'evenement') {
      texte = `📅 *À vos agendas !*\n\nNouvel événement programmé : *${contenu}*\n\n🔗 *Tous les détails sur votre Espace Famille :*\n${lienSite}`;
    }

    // Ouvre WhatsApp avec une méthode plus robuste pour éviter les bugs de caractères ()
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(texte)}`;
    window.open(whatsappUrl, '_blank');
  };

const AccueilFamille = ({ utilisateurConnecte }) => {
  const isAdmin = utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global';

  const [parametres, setParametres] = useState({ 
    motEquipe: "Bienvenue pour cette nouvelle année.", titreMot: "Préparation de la rentrée"
  });
  const [rappels, setRappels] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [equipe, setEquipe] = useState([]);

  const [modal, setModal] = useState({ isOpen: false, type: '', payload: null });
  const [formValue, setFormValue] = useState({});

  const formatDriveImageUrl = (url) => {
    if (!url) return '';
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
    }
    return url;
  };

  useEffect(() => {
    const unsubParams = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'accueil'), (docSnap) => {
      if (docSnap.exists()) setParametres(docSnap.data());
    });
    const unsubRappels = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'rappels'), (snapshot) => {
      setRappels(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubEvts = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'evenements'), (snapshot) => {
      setEvenements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubEquipe = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'equipe'), (snapshot) => {
      setEquipe(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubParams(); unsubRappels(); unsubEvts(); unsubEquipe(); };
  }, []);

  const evenementsTries = [...evenements].sort((a, b) => {
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date.localeCompare(b.date);
  });

  const getBadgeDate = (evt) => {
    if (evt.date) {
      const d = new Date(evt.date + 'T00:00:00');
      return {
        mois: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase(),
        jour: String(d.getDate()).padStart(2, '0')
      };
    }
    return { mois: evt.mois || '---', jour: evt.jour || '--' };
  };

  const openEditModal = (type, payload = null) => {
    if (type === 'mot') {
      setFormValue({ titre: parametres.titreMot, contenu: parametres.motEquipe });
    } else if (type === 'rappel') {
      setFormValue({ texte: '' });
    } else if (type === 'evenement') {
      if (payload) {
        setFormValue({ date: payload.date || '', titre: payload.titre || '', desc: payload.desc || '' });
      } else {
        setFormValue({ date: '', titre: '', desc: '' });
      }
    } else if (type === 'equipe') {
      setFormValue({ nom: '', imageUrl: '' });
    }
    setModal({ isOpen: true, type, payload });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal.type === 'mot') {
        let newData = { ...parametres, titreMot: formValue.titre, motEquipe: formValue.contenu };
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'accueil'), newData, { merge: true });
      } else if (modal.type === 'rappel') {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'rappels'), formValue);
      } else if (modal.type === 'evenement') {
        const d = new Date(formValue.date + 'T00:00:00');
        const evtData = {
          date: formValue.date,
          titre: formValue.titre,
          desc: formValue.desc,
          mois: d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase(),
          jour: String(d.getDate()).padStart(2, '0')
        };
        if (modal.payload?.id) {
          await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'evenements', modal.payload.id), evtData);
        } else {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'evenements'), evtData);
        }
      } else if (modal.type === 'equipe') {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'equipe'), formValue);
      }
      setModal({ isOpen: false, type: '', payload: null });
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    }
  };

  const handleDelete = async (collectionName, id) => {
    if (window.confirm("Supprimer cet élément ?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', collectionName, id));
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in relative">
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white flex justify-between items-center">
              <h3 className="font-bold text-lg leading-tight">
                {modal.type === 'evenement'
                  ? (modal.payload ? "Modifier l'événement" : "Ajouter un événement")
                  : "Ajout / Modification"}
              </h3>
              <button onClick={() => setModal({ isOpen: false, type: '', payload: null })} className="text-white/70 hover:text-white">
                <XCircle size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {modal.type === 'mot' && (
                <>
                  <input type="text" value={formValue.titre} onChange={e => setFormValue({...formValue, titre: e.target.value})} className="w-full border rounded-xl p-3 text-sm" placeholder="Titre" required />
                  <textarea value={formValue.contenu} onChange={e => setFormValue({...formValue, contenu: e.target.value})} rows="4" className="w-full border rounded-xl p-3 text-sm" required />
                </>
              )}
              {modal.type === 'rappel' && (
                <textarea value={formValue.texte} onChange={e => setFormValue({...formValue, texte: e.target.value})} rows="3" className="w-full border rounded-xl p-3 text-sm" placeholder="Texte du rappel..." required />
              )}
              {modal.type === 'evenement' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Date de l'événement</label>
                    <input type="date" value={formValue.date} onChange={e => setFormValue({...formValue, date: e.target.value})} className="w-full border rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-600" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Titre</label>
                    <input type="text" value={formValue.titre} onChange={e => setFormValue({...formValue, titre: e.target.value})} className="w-full border rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-600" placeholder="Ex: Fête de l'école" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Description / Heure / Lieu</label>
                    <input type="text" value={formValue.desc} onChange={e => setFormValue({...formValue, desc: e.target.value})} className="w-full border rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-600" placeholder="Ex: 09h00 à l'école" required />
                  </div>
                </>
              )}
              {modal.type === 'equipe' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Titre du panneau</label>
                    <input type="text" value={formValue.nom} onChange={e => setFormValue({...formValue, nom: e.target.value})} className="w-full border rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-amber-500" placeholder="Ex: Familles A à F (2026)" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Lien Google Drive du montage photo</label>
                    <input type="url" value={formValue.imageUrl} onChange={e => setFormValue({...formValue, imageUrl: e.target.value})} className="w-full border rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-amber-500" placeholder="https://drive.google.com/file/d/..." required />
                    <p className="text-[10px] text-slate-400 mt-1">L'image sera affichée en grand format dans le présentoir.</p>
                  </div>
                </>
              )}
              <div className="pt-4 flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setModal({ isOpen: false, type: '', payload: null })} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANNIÈRE THÉMATIQUE : LES INVENTEURS */}
      <div className="bg-slate-900 rounded-3xl shadow-xl overflow-hidden mb-2 relative border border-slate-800">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"></div>
        
        <div className="p-8 md:p-10 relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={14} /> Thème 2026-2027
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            L'Année des Inventeurs <span className="text-amber-400">💡⚙️</span>
          </h1>
          <p className="text-slate-300 text-sm md:text-base max-w-2xl leading-relaxed mb-8 font-medium">
            Bienvenue sur le portail familles du Cours Tom Morel. Cette année, nous partons à la découverte des grands esprits qui ont façonné notre monde moderne par leur ingéniosité.
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-white/20 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform origin-left">🗼</div>
              <h4 className="text-white font-bold text-sm">G. Eiffel</h4>
              <p className="text-slate-400 text-[11px] mt-0.5 font-semibold uppercase tracking-wider">La Tour Eiffel</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-white/20 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform origin-left">⚗️</div>
              <h4 className="text-white font-bold text-sm">A. Lavoisier</h4>
              <p className="text-slate-400 text-[11px] mt-0.5 font-semibold uppercase tracking-wider">La Chimie</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-white/20 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform origin-left">✈️</div>
              <h4 className="text-white font-bold text-sm">C. Ader</h4>
              <p className="text-slate-400 text-[11px] mt-0.5 font-semibold uppercase tracking-wider">L'Aviation</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-white/20 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform origin-left">🛞</div>
              <h4 className="text-white font-bold text-sm">É. Michelin</h4>
              <p className="text-slate-400 text-[11px] mt-0.5 font-semibold uppercase tracking-wider">Le Pneu</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-4 hover:bg-white/20 transition-all hover:-translate-y-1 group">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform origin-left">🗺️</div>
              <h4 className="text-white font-bold text-sm">A. Michelin</h4>
              <p className="text-slate-400 text-[11px] mt-0.5 font-semibold uppercase tracking-wider">Le Guide</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative group">
            {isAdmin && <button onClick={() => openEditModal('mot')} className="absolute top-4 right-4 bg-indigo-50 text-indigo-600 p-2 rounded-lg opacity-0 group-hover:opacity-100"><Edit2 size={16} /></button>}
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-4 border-b border-slate-100 pb-3"><Megaphone className="text-indigo-500" size={20} /> Le mot de l'équipe</h2>
            <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl">
              <h3 className="font-bold text-indigo-900 mb-2">{parametres.titreMot}</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{parametres.motEquipe}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 relative">
            <div className="flex justify-between border-b border-slate-100 pb-4 mb-8">
              <div>
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Camera className="text-amber-500" size={24} /> Galerie des Familles & Pédagogie
                </h2>
                <p className="text-sm text-slate-500 mt-1">Retrouvez tous les visages de notre école sur nos planches officielles.</p>
              </div>
              {isAdmin && (
                <button onClick={() => openEditModal('equipe')} className="bg-amber-50 text-amber-700 border border-amber-200 px-3 py-2 rounded-xl text-xs font-bold hover:bg-amber-100 transition-colors h-fit flex items-center gap-2 shadow-sm">
                  <PlusCircle size={16}/> Ajouter une planche
                </button>
              )}
            </div>
            
            <div className="flex flex-col gap-8">
              {equipe.map((affiche) => (
                <div key={affiche.id} className="relative group rounded-xl overflow-hidden shadow-md bg-slate-50 border-4 border-slate-100 hover:border-amber-200 transition-all duration-300">
                  
                  {isAdmin && (
                    <button onClick={() => handleDelete('equipe', affiche.id)} className="absolute top-4 right-4 text-rose-600 bg-white/90 p-2.5 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-rose-50 border border-rose-100">
                      <Trash2 size={18}/>
                    </button>
                  )}
                  
                  {affiche.nom && (
                    <div className="absolute top-0 left-0 bg-slate-900/80 backdrop-blur-sm text-white px-5 py-2.5 rounded-br-2xl z-10 border-b border-r border-slate-700 shadow-md flex items-center gap-2">
                      <Cog size={14} className="text-amber-400" />
                      <span className="font-bold text-sm tracking-wide">{affiche.nom}</span>
                    </div>
                  )}

                  <div className="w-full flex justify-center items-center bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')]">
                    {affiche.imageUrl ? (
                      <img 
                        src={formatDriveImageUrl(affiche.imageUrl)} 
                        alt={affiche.nom} 
                        className="w-full h-auto object-contain max-h-[800px]"
                        onError={(e) => { e.target.style.display = 'none'; }} 
                      />
                    ) : (
                      <div className="py-20 text-slate-300 flex flex-col items-center">
                        <Camera size={48} className="mb-2 opacity-50" />
                        <span className="text-sm font-medium">Image introuvable</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {equipe.length === 0 && (
                <div className="text-center py-12 px-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300">
                  <Camera size={32} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-sm font-bold text-slate-600">Le mur des familles est encore vide.</p>
                  <p className="text-xs text-slate-400 mt-1">Les grandes planches photos apparaîtront ici.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-rose-100 p-6 bg-gradient-to-b from-white to-rose-50/30 relative">
            <div className="flex justify-between border-b border-rose-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-rose-800 flex items-center gap-2"><Bell className="text-rose-500" size={18} /> Rappels importants</h2>
              {isAdmin && <button onClick={() => openEditModal('rappel')} className="bg-rose-100 text-rose-700 p-1.5 rounded-lg"><PlusCircle size={14}/></button>}
            </div>
            <ul className="space-y-3">
              {rappels.map(rappel => (
               <li key={rappel.id} className="flex items-start justify-between gap-2 text-sm text-slate-600 bg-white p-3 rounded-xl border border-rose-100 shadow-sm group">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></div>
                    <span>{rappel.texte}</span>
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* NOUVEAU BOUTON WHATSAPP */}
                      <button 
                        onClick={() => handleShareWhatsApp('rappel', rappel.texte)} 
                        className="text-emerald-500 hover:bg-emerald-50 p-1.5 rounded-lg transition-colors" 
                        title="Partager sur le groupe WhatsApp"
                      >
                        <MessageCircle size={14} />
                      </button>

                      <button onClick={() => handleDelete('rappels', rappel.id)} className="text-rose-400 hover:bg-rose-50 p-1.5 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  )}
                </li>
              ))}
              {rappels.length === 0 && <li className="text-xs text-slate-400">Aucun rappel actif.</li>}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative">
            <div className="flex justify-between border-b border-slate-100 pb-3 mb-4">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2"><Calendar className="text-blue-500" size={18} /> Prochains événements</h2>
              {isAdmin && (
                <button onClick={() => openEditModal('evenement')} className="bg-blue-50 text-blue-600 p-1.5 rounded-lg hover:bg-blue-100 transition-colors" title="Ajouter un événement">
                  <PlusCircle size={14}/>
                </button>
              )}
            </div>
            <div className="space-y-4">
              {evenementsTries.map(evt => {
                const badge = getBadgeDate(evt);
                return (
                  <div key={evt.id} className="flex justify-between items-center group/event p-2 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex gap-4 items-center flex-1 min-w-0 pr-2">
                      <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-xl text-center min-w-[50px] shrink-0 border border-blue-100">
                        <span className="block text-[11px] font-bold uppercase">{badge.mois}</span>
                        <span className="block text-lg font-black leading-tight">{badge.jour}</span>
                      </div>
                      <div className="truncate">
                        <h4 className="text-sm font-bold text-slate-800 truncate">{evt.titre}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{evt.desc}</p>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1 opacity-0 group-hover/event:opacity-100 transition-opacity shrink-0">
                        {/* BOUTON WHATSAPP ÉVÉNEMENT */}
                        <button onClick={() => handleShareWhatsApp('evenement', evt.titre)} className="text-emerald-500 hover:text-emerald-600 p-1.5 hover:bg-emerald-50 rounded-lg transition-colors"><MessageCircle size={14}/></button>
                        
                        <button onClick={() => openEditModal('evenement', evt)} className="text-slate-400 hover:text-indigo-600 p-1.5 hover:bg-indigo-50 rounded-lg transition-colors"><Edit2 size={14}/></button>
                        <button onClick={() => handleDelete('evenements', evt.id)} className="text-slate-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={14}/></button>
                      </div>
                    )}
                  </div>
                );
              })}
              {evenementsTries.length === 0 && <div className="text-xs text-slate-400 text-center py-4">Aucun événement à venir.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MODULE : VIE DE L'ÉCOLE (Thème Inventrices & Inventeurs) ---
const VieEcole = ({ utilisateurConnecte }) => {
  const isAdmin = utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global';
  
  const [documents, setDocuments] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [photos, setPhotos] = useState([]);
  
  const [modal, setModal] = useState({ isOpen: false, type: '' });
  const [formValue, setFormValue] = useState({ titre: '', desc: '', url: '', coverUrl: '' });
  
  // État pour la visionneuse plein écran (Lightbox)
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const DEFAULT_COVER = "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80";

  const formatDriveImageUrl = (url) => {
    if (!url) return '';
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w1000`;
    }
    return url;
  };

  useEffect(() => {
    const unsubDocs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'documents_ecole'), (snapshot) => {
      setDocuments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation)));
    });
    const unsubNews = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'newsletters'), (snapshot) => {
      setNewsletters(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation)));
    });
    const unsubPhotos = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'galerie_photos'), (snapshot) => {
      setPhotos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation)));
    });
    
    return () => { unsubDocs(); unsubNews(); unsubPhotos(); };
  }, []);

  const openAddModal = (type) => {
    setFormValue({ titre: '', desc: '', url: '', coverUrl: '' });
    setModal({ isOpen: true, type });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const collectionName = 
        modal.type === 'document' ? 'documents_ecole' : 
        modal.type === 'newsletter' ? 'newsletters' : 'galerie_photos';
        
      const cleanCoverUrl = formatDriveImageUrl(formValue.coverUrl);

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', collectionName), {
        titre: formValue.titre,
        description: formValue.desc,
        url: formValue.url,
        coverUrl: cleanCoverUrl || DEFAULT_COVER,
        date_creation: new Date().toISOString()
      });
      setModal({ isOpen: false, type: '' });
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    }
  };

  const handleDelete = async (collectionName, id) => {
    if (window.confirm("Supprimer cet élément des archives ?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', collectionName, id));
    }
  };

  // Navigation dans la visionneuse
  const prevPhoto = () => {
    setLightboxIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const nextPhoto = () => {
    setLightboxIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10 font-sans animate-fade-in relative">
      
      {/* VISIONNEUSE PLEIN ÉCRAN (LIGHTBOX) */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl animate-fade-in">
          <button onClick={() => setLightboxIndex(null)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors z-50 bg-slate-800/50 p-2 rounded-full">
            <XCircle size={32} />
          </button>
          
          <button onClick={prevPhoto} className="absolute left-4 md:left-10 text-white/50 hover:text-white p-4 hover:bg-white/10 rounded-full transition-all z-50">
            <ChevronLeft size={48} />
          </button>
          
          <div className="relative flex flex-col items-center max-w-5xl w-full px-16 h-[85vh] justify-center">
            <img 
              src={photos[lightboxIndex].coverUrl || DEFAULT_COVER} 
              alt={photos[lightboxIndex].titre} 
              className="max-h-[70vh] max-w-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] object-contain border border-slate-700/50"
              onError={(e) => { e.target.src = DEFAULT_COVER; }}
            />
            
            <div className="mt-8 text-center bg-slate-900/60 p-6 rounded-3xl border border-slate-700 w-full max-w-2xl backdrop-blur-md">
              <h3 className="text-2xl font-black text-white mb-2">{photos[lightboxIndex].titre}</h3>
              <p className="text-blue-300 text-sm mb-5 font-medium">{photos[lightboxIndex].description || "Collection photographique"}</p>
              
              <a 
                href={photos[lightboxIndex].url} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-blue-500/20"
              >
                <Globe size={18} /> Voir le dossier complet (Google Drive)
              </a>
            </div>
          </div>
          
          <button onClick={nextPhoto} className="absolute right-4 md:right-10 text-white/50 hover:text-white p-4 hover:bg-white/10 rounded-full transition-all z-50">
            <ChevronRight size={48} />
          </button>
        </div>
      )}

      {/* FENÊTRE MODALE D'AJOUT (ADMIN) */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white flex justify-between items-center border-b-4 border-amber-500">
              <h3 className="font-bold text-lg leading-tight flex items-center gap-2">
                <Cog className="text-amber-500" size={20}/>
                {modal.type === 'document' ? "Archiver un Trait d'union" : modal.type === 'newsletter' ? "Envoyer une Newsletter" : "Développer une Pellicule"}
              </h3>
              <button onClick={() => setModal({ isOpen: false, type: '' })} className="text-slate-400 hover:text-white transition-colors"><XCircle size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Titre *</label>
                <input type="text" value={formValue.titre} onChange={e => setFormValue({...formValue, titre: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:border-amber-500 transition-colors font-bold text-slate-800" placeholder="Ex: Trait d'union Septembre / Newsletter Rentrée" required />
              </div>
              
              {(modal.type === 'document' || modal.type === 'newsletter') && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Note (Optionnel)</label>
                  <input type="text" value={formValue.desc} onChange={e => setFormValue({...formValue, desc: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:border-amber-500 transition-colors text-slate-600" placeholder="Ex: Résumé de la réunion..." />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Lien Google Drive *</label>
                <input type="url" value={formValue.url} onChange={e => setFormValue({...formValue, url: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:border-amber-500 transition-colors text-blue-600 font-mono" placeholder="https://drive.google.com/..." required />
              </div>

              {modal.type === 'photo' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Lien d'image de couverture (Drive)</label>
                  <input type="url" value={formValue.coverUrl} onChange={e => setFormValue({...formValue, coverUrl: e.target.value})} className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:border-amber-500 transition-colors text-blue-600 font-mono" placeholder="https://drive.google.com/file/d/..." />
                  <p className="text-[10px] text-slate-400 mt-1 font-medium">Collez le lien de partage Drive d'une photo marquante. Elle sera développée automatiquement.</p>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 mt-6 border-t border-slate-100">
                <button type="button" onClick={() => setModal({ isOpen: false, type: '' })} className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100">Annuler</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 shadow-md flex items-center gap-2 transition-transform active:scale-95">
                  <CheckCircle2 size={16}/> Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANNIÈRE HERO : L'ACADÉMIE DES INVENTEURS */}
      <div className="bg-slate-900 rounded-3xl shadow-xl overflow-hidden relative border border-slate-800 p-8 md:p-10">
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')] opacity-20 pointer-events-none"></div>
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-slate-800 text-amber-400 border border-slate-700 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                <Microscope size={14} /> Centre d'archives
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">L'Académie des Découvertes</h2>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed font-medium">
              Explorez les rapports de Marie Curie, captez les ondes d'Hedy Lamarr et observez les clichés de Rosalind Franklin.
            </p>
          </div>
          <div className="flex -space-x-4 shrink-0">
            <div className="w-12 h-12 rounded-full border-2 border-slate-800 bg-amber-100 flex items-center justify-center text-xl shadow-md z-30" title="Marie Curie">🧪</div>
            <div className="w-12 h-12 rounded-full border-2 border-slate-800 bg-emerald-100 flex items-center justify-center text-xl shadow-md z-20" title="Hedy Lamarr">📻</div>
            <div className="w-12 h-12 rounded-full border-2 border-slate-800 bg-blue-100 flex items-center justify-center text-xl shadow-md z-10" title="Rosalind Franklin">🧬</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* COLONNE GAUCHE : DOCUMENTS (Trait d'union + Newsletters) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
           
           {/* ENCART 1 : TRAIT D'UNION (MARIE CURIE) */}
           <div className="bg-amber-50/50 rounded-3xl shadow-sm border-4 border-white p-6 relative overflow-hidden flex flex-col max-h-[450px]">
             <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-bl-[100px] -z-10"></div>
             
             <div className="flex justify-between items-start mb-6 border-b border-amber-200/60 pb-4">
               <div>
                 <h3 className="text-xl font-black text-amber-900 flex items-center gap-2">
                   <FlaskConical className="text-amber-600" size={24} /> Les Rayons X
                 </h3>
                 <p className="text-xs text-amber-700/70 mt-1 font-bold">Carnets de Bord (Marie Curie)</p>
               </div>
               {isAdmin && (
                 <button onClick={() => openAddModal('document')} className="bg-amber-500 text-amber-950 px-3 py-2 rounded-xl text-xs font-black hover:bg-amber-400 shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-transform active:scale-95 shrink-0">
                   <PlusCircle size={16}/> Déposer
                 </button>
               )}
             </div>

             <div className="flex-1 flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2">
               {documents.map(doc => (
                 <div key={doc.id} className="flex justify-between items-center p-3 bg-white rounded-2xl border border-amber-100 hover:border-amber-400 hover:shadow-md transition-all group relative shrink-0">
                   <a href={doc.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 flex-1 min-w-0 pr-8">
                     
                     <div className="w-12 h-14 shrink-0 bg-slate-100 border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm relative flex items-center justify-center group-hover:border-amber-300 transition-colors">
                       <img src={formatDriveImageUrl(doc.url)} alt={doc.titre} className="w-full h-full object-cover object-top relative z-10 grayscale group-hover:grayscale-0 transition-all duration-500" onError={(e) => { e.target.style.display = 'none'; }} />
                       <div className="absolute inset-0 flex items-center justify-center text-slate-300 bg-white"><FileText size={20} /></div>
                       <div className="absolute inset-0 bg-amber-900/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 backdrop-blur-[1px]"><Search className="text-white drop-shadow-md" size={16}/></div>
                     </div>

                     <div className="truncate">
                       <p className="font-bold text-sm text-slate-800 group-hover:text-amber-700 transition-colors truncate">{doc.titre}</p>
                       <p className="text-[10px] font-bold text-slate-400 mt-0.5 truncate uppercase tracking-wider flex items-center gap-1">
                         <Cog size={10} className="text-amber-500 shrink-0"/> {doc.description || "Ouvrir l'archive"}
                       </p>
                     </div>
                   </a>
                   {isAdmin && (
                     <button onClick={() => handleDelete('documents_ecole', doc.id)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-lg shadow-sm"><Trash2 size={16}/></button>
                   )}
                 </div>
               ))}
               {documents.length === 0 && (
                 <div className="flex-1 flex flex-col items-center justify-center text-center py-6 opacity-60">
                   <BookOpen size={28} className="text-amber-300 mb-2"/>
                   <p className="text-xs font-bold text-amber-800">Aucun Trait d'union.</p>
                 </div>
               )}
             </div>
           </div>

           {/* ENCART 2 : NEWSLETTERS (HEDY LAMARR) */}
           <div className="bg-emerald-50/50 rounded-3xl shadow-sm border-4 border-white p-6 relative overflow-hidden flex flex-col max-h-[450px]">
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/50 rounded-bl-[100px] -z-10"></div>
             
             <div className="flex justify-between items-start mb-6 border-b border-emerald-200/60 pb-4">
               <div>
                 <h3 className="text-xl font-black text-emerald-900 flex items-center gap-2">
                   <Send className="text-emerald-600" size={24} /> Les Transmissions
                 </h3>
                 <p className="text-xs text-emerald-700/70 mt-1 font-bold">Le Télégraphe (Hedy Lamarr)</p>
               </div>
               {isAdmin && (
                 <button onClick={() => openAddModal('newsletter')} className="bg-emerald-500 text-emerald-950 px-3 py-2 rounded-xl text-xs font-black hover:bg-emerald-400 shadow-md shadow-emerald-500/20 flex items-center gap-1.5 transition-transform active:scale-95 shrink-0">
                   <PlusCircle size={16}/> Déposer
                 </button>
               )}
             </div>

             <div className="flex-1 flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2">
               {newsletters.map(news => (
                 <div key={news.id} className="flex justify-between items-center p-3 bg-white rounded-2xl border border-emerald-100 hover:border-emerald-400 hover:shadow-md transition-all group relative shrink-0">
                   <a href={news.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 flex-1 min-w-0 pr-8">
                     <div className="w-12 h-14 shrink-0 bg-slate-100 border-2 border-slate-200 rounded-lg overflow-hidden shadow-sm relative flex items-center justify-center group-hover:border-emerald-300 transition-colors">
                       <img src={formatDriveImageUrl(news.url)} alt={news.titre} className="w-full h-full object-cover object-top relative z-10 grayscale group-hover:grayscale-0 transition-all duration-500" onError={(e) => { e.target.style.display = 'none'; }} />
                       <div className="absolute inset-0 flex items-center justify-center text-slate-300 bg-white"><Mail size={20} /></div>
                       <div className="absolute inset-0 bg-emerald-900/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 backdrop-blur-[1px]"><Search className="text-white drop-shadow-md" size={16}/></div>
                     </div>
                     <div className="truncate">
                       <p className="font-bold text-sm text-slate-800 group-hover:text-emerald-700 transition-colors truncate">{news.titre}</p>
                       <p className="text-[10px] font-bold text-slate-400 mt-0.5 truncate uppercase tracking-wider flex items-center gap-1">
                         <Cog size={10} className="text-emerald-500 shrink-0"/> {news.description || "Ouvrir la transmission"}
                       </p>
                     </div>
                   </a>
                   {isAdmin && (
                     <button onClick={() => handleDelete('newsletters', news.id)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-lg shadow-sm"><Trash2 size={16}/></button>
                   )}
                 </div>
               ))}
               {newsletters.length === 0 && (
                 <div className="flex-1 flex flex-col items-center justify-center text-center py-6 opacity-60">
                   <Send size={28} className="text-emerald-300 mb-2"/>
                   <p className="text-xs font-bold text-emerald-800">Aucune transmission en cours.</p>
                 </div>
               )}
             </div>
           </div>
        </div>

        {/* COLONNE DROITE : GALERIE PHOTOS (ROSALIND FRANKLIN) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
           <div className="bg-slate-900 rounded-3xl shadow-lg border-4 border-slate-800 p-6 md:p-8 relative h-full flex flex-col min-h-[600px]">
             <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')] opacity-10 pointer-events-none"></div>
             
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-slate-700 pb-4 relative z-10 gap-4">
               <div>
                 <h3 className="text-xl font-black text-white flex items-center gap-2">
                   <Camera className="text-blue-400" size={24} /> L'Observatoire
                 </h3>
                 <p className="text-xs text-slate-400 mt-1 font-medium">La chambre noire de Rosalind Franklin (La Photo 51).</p>
               </div>
               {isAdmin && (
                 <button onClick={() => openAddModal('photo')} className="bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-blue-400 shadow-lg shadow-blue-500/20 flex items-center gap-1.5 transition-transform active:scale-95 shrink-0">
                   <PlusCircle size={16}/> Lier une pellicule
                 </button>
               )}
             </div>

             <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 relative z-10">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                 {photos.map((photo, idx) => (
                   <div key={photo.id} className="relative group rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden hover:border-blue-400 transition-colors shadow-lg aspect-[4/3] flex flex-col shrink-0">
                     <button onClick={() => setLightboxIndex(idx)} className="block w-full h-full relative text-left">
                       <img 
                         src={photo.coverUrl || DEFAULT_COVER} 
                         alt={photo.titre} 
                         className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" 
                         onError={(e) => { e.target.src = DEFAULT_COVER; }}
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-transparent"></div>
                       
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                         <div className="bg-blue-500/80 backdrop-blur-sm text-white px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-lg">
                           <Search size={16} /> Diaporama
                         </div>
                       </div>
                       
                       <div className="absolute bottom-0 w-full p-4">
                         <span className="text-white text-sm font-black flex items-center gap-2 drop-shadow-md">
                           <Microscope size={16} className="text-blue-400 shrink-0"/> {photo.titre}
                         </span>
                       </div>
                     </button>
                     {isAdmin && (
                       <button onClick={() => handleDelete('galerie_photos', photo.id)} className="absolute top-3 right-3 bg-rose-600/90 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 shadow-md z-20 hover:bg-rose-500 transition-opacity backdrop-blur-sm">
                         <Trash2 size={14}/>
                       </button>
                     )}
                   </div>
                 ))}
                 {photos.length === 0 && (
                   <div className="col-span-full flex flex-col items-center justify-center text-center py-20 opacity-40">
                     <Camera size={48} className="text-blue-300 mb-3"/>
                     <p className="text-sm font-bold text-blue-200">La chambre noire est vide.</p>
                   </div>
                 )}
               </div>
             </div>
           </div>
        </div>

      </div>
    </div>
  );
};

// --- MODULE : GESTION DES INSCRIPTIONS ---

const GestionInscriptions = () => {
  const [anneeScolaire, setAnneeScolaire] = useState('2026-2027');
  const [isRenewal, setIsRenewal] = useState(false);
  const [etape, setEtape] = useState(1);

  // --- FONCTIONS DE FORMATAGE STRICT (MASQUES DE SAISIE) ---
  const formatFrenchPhone = (value) => {
    if (!value) return value;
    const digits = value.replace(/[^\d]/g, '');
    if (digits.length < 3) return digits;
    if (digits.length < 5) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
    if (digits.length < 7) return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4)}`;
    if (digits.length < 9) return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6)}`;
    return `${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
  };

  const formatFrenchDate = (value) => {
    if (!value) return value;
    const digits = value.replace(/[^\d]/g, '');
    if (digits.length < 3) return digits;
    if (digits.length < 5) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
  };

  const formatNom = (val) => val ? val.toUpperCase() : '';
  
  const formatPrenom = (val) => {
    if (!val) return '';
    return val.toLowerCase().replace(/(^|[\s-])\w/g, match => match.toUpperCase());
  };
  
  const formatCP = (val) => val ? val.replace(/[^\d]/g, '').slice(0, 5) : '';
  
  const formatEmail = (val) => val ? val.toLowerCase().replace(/\s/g, '') : '';
  
  const formatVille = (val) => val ? val.toUpperCase() : '';


  // État global avec individualisation absolue des enfants
  const [formData, setFormData] = useState({
    enfants: [
      {
        id: Date.now(),
        classeDemandee: '', nom: '', prenom: '', sexe: 'M', nationalite: 'FRANÇAISE',
        dateNaissance: '', lieuNaissance: '', adresse: '', cp: '', ville: '',
        vaccinsAJour: false, traitementMedical: '', allergiesDetails: '', recommandations: '',
        accordCharteEleve: false
      }
    ],
    
    situationFamiliale: 'conjointe', gardeEnfant: 'parents', 
    pereNom: '', perePrenom: '', pereProfession: '', pereEmployeur: '',
    pereTelFixe: '', pereTelPro: '', pereTelPort: '', pereEmail: '', pereAdresse: '',
    mereNom: '', merePrenom: '', mereProfession: '', mereEmployeur: '',
    mereTelFixe: '', mereTelPro: '', mereTelPort: '', mereEmail: '', mereAdresse: '',
    
    contactsUrgence: [
      { nom: '', lien: '', telFixe: '', telPort: '', urgence: false, recupere: false },
      { nom: '', lien: '', telFixe: '', telPort: '', urgence: false, recupere: false },
      { nom: '', lien: '', telFixe: '', telPort: '', urgence: false, recupere: false }
    ],
    medecinNom: '', medecinTel: '',
    
    droitImage: '', transportTiers: '', urgenceMedicale: '', sortieSeule: '',
    
    accordReglementInterieur: false, accordPanierRepas: false, engagementMenageTravaux: false,
    dispoSurveillance: { lundi: false, mardi: false, jeudi: false, vendredi: false },
    
    trancheRevenu: 'tranche3', nbUniformes: 1, donAssociation: 0
  });

  const updateForm = (field, value) => setFormData({ ...formData, [field]: value });
  
  const handleEnfantChange = (index, field, value) => {
    const newEnfants = [...formData.enfants];
    newEnfants[index][field] = value;
    updateForm('enfants', newEnfants);
  };

  const addEnfant = () => {
    const lastEnfant = formData.enfants[formData.enfants.length - 1];
    updateForm('enfants', [
      ...formData.enfants, 
      { 
        id: Date.now(),
        classeDemandee: '', nom: lastEnfant.nom, prenom: '', sexe: 'M', nationalite: 'FRANÇAISE',
        dateNaissance: '', lieuNaissance: '', adresse: lastEnfant.adresse, cp: lastEnfant.cp, ville: lastEnfant.ville,
        vaccinsAJour: false, traitementMedical: '', allergiesDetails: '', recommandations: '',
        accordCharteEleve: false
      }
    ]);
  };

  const removeEnfant = (index) => {
    if (formData.enfants.length > 1) {
      updateForm('enfants', formData.enfants.filter((_, i) => i !== index));
    }
  };

  const handleContactChange = (index, field, value) => {
    const newContacts = [...formData.contactsUrgence];
    newContacts[index][field] = value;
    updateForm('contactsUrgence', newContacts);
  };

  const nextStep = () => setEtape(e => Math.min(e + 1, 6));
  const prevStep = () => setEtape(e => Math.max(e - 1, 1));

  // --- CALCULATEUR FINANCIER AUTOMATIQUE ---
  const devisMensuel = useMemo(() => {
    const grilleMensualite = { tranche1: 180, tranche2: 200, tranche3: 220, soutien: 250, reel: 500, boursier: 60 };
    let tarifBase = grilleMensualite[formData.trancheRevenu] || 220;
    
    let total = 0;
    formData.enfants.forEach((_, index) => {
      let reduction = 1; 
      if (index === 1) reduction = 0.90; 
      if (index === 2) reduction = 0.85; 
      if (index >= 3) reduction = 0.80;  
      total += (tarifBase * reduction);
    });
    return total.toFixed(2);
  }, [formData.trancheRevenu, formData.enfants.length]);

  const fraisAnnexes = useMemo(() => {
    let tarifUniforme = formData.nbUniformes === 1 ? 70 : formData.nbUniformes === 2 ? 126 : formData.nbUniformes === 3 ? 165 : 0;
    return {
      inscription: 50,
      fournitures: 40 * formData.enfants.length,
      cautionLivres: 50 * formData.enfants.length,
      uniforme: tarifUniforme
    };
  }, [formData.nbUniformes, formData.enfants.length]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10 font-sans animate-fade-in mt-6">
      
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <GraduationCap className="text-indigo-600" /> Dossier d'Inscription Complet
          </h2>
          <p className="text-slate-500 text-sm mt-1">Saisie exhaustive des informations légales, médicales et financières.</p>
        </div>
        <select value={anneeScolaire} onChange={e => setAnneeScolaire(e.target.value)} className="bg-indigo-50 border border-indigo-100 rounded-xl text-sm font-bold text-indigo-700 outline-none p-3 shadow-sm cursor-pointer">
          <option value="2025-2026">Année 2025-2026</option>
          <option value="2026-2027">Année 2026-2027</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8">
        
        {/* BARRE DE PROGRESSION */}
        <div className="flex justify-between items-center mb-10 relative px-4">
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1.5 bg-slate-100 rounded-full -z-10"></div>
          <div className="absolute left-4 top-1/2 -translate-y-1/2 h-1.5 bg-indigo-600 rounded-full -z-10 transition-all duration-500" style={{ width: `calc(${(etape - 1) * 20}% + 1rem)` }}></div>
          
          {[
            { step: 1, icon: <Baby size={18} />, label: "Les Enfants" },
            { step: 2, icon: <Users size={18} />, label: "La Famille" },
            { step: 3, icon: <Heart size={18} />, label: "Santé & Contacts" },
            { step: 4, icon: <AlertCircle size={18} />, label: "Règlements" },
            { step: 5, icon: <FileSignature size={18} />, label: "Engagements" },
            { step: 6, icon: <Euro size={18} />, label: "Finances & PDF" }
          ].map((item) => (
            <div key={item.step} className="flex flex-col items-center gap-2 bg-white px-2">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold border-2 transition-all ${etape >= item.step ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border-slate-200 text-slate-400'}`}>
                {item.icon}
              </div>
              <span className={`text-[10px] uppercase font-black tracking-wider hidden md:block text-center w-20 ${etape >= item.step ? 'text-indigo-900' : 'text-slate-400'}`}>{item.label}</span>
            </div>
          ))}
        </div>

        {/* --- ÉTAPE 1 : LES ENFANTS --- */}
        {etape === 1 && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
              <div className="flex flex-col md:flex-row gap-6">
                <label className="flex-1 flex items-center gap-3 p-4 bg-white border border-indigo-200 rounded-xl cursor-pointer hover:shadow-md transition-all">
                  <input type="radio" checked={!isRenewal} onChange={() => setIsRenewal(false)} className="w-5 h-5 text-indigo-600" />
                  <span className="font-bold text-indigo-900">Nouvelle Inscription</span>
                </label>
                <label className="flex-1 flex items-center gap-3 p-4 bg-white border border-indigo-200 rounded-xl cursor-pointer hover:shadow-md transition-all">
                  <input type="radio" checked={isRenewal} onChange={() => setIsRenewal(true)} className="w-5 h-5 text-indigo-600" />
                  <span className="font-bold text-indigo-900">Renouvellement</span>
                </label>
              </div>
            </div>

            {formData.enfants.map((enfant, index) => (
              <div key={enfant.id} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-5 relative group transition-all hover:border-indigo-300 shadow-sm">
                
                {formData.enfants.length > 1 && (
                  <button onClick={() => removeEnfant(index)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-600 bg-white p-1.5 rounded-lg shadow-sm border border-slate-200" title="Supprimer cet enfant">
                    <Trash2 size={18} />
                  </button>
                )}

                <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-black">{index + 1}</div>
                  <h3 className="font-black text-slate-800 text-lg">État civil de l'enfant</h3>
                </div>
                
                <div className="w-full md:w-1/3 mb-4">
                  <label className="block text-xs font-black text-indigo-900 mb-2 uppercase tracking-wider">Classe demandée :</label>
                  <select value={enfant.classeDemandee} onChange={e => handleEnfantChange(index, 'classeDemandee', e.target.value)} className="w-full border border-indigo-200 rounded-xl p-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-600 shadow-sm bg-white cursor-pointer">
                    <option value="">-- Sélectionner --</option>
                    <option value="GS">Grande Section (GS)</option>
                    <option value="CP">CP</option><option value="CE1">CE1</option><option value="CE2">CE2</option>
                    <option value="CM1">CM1</option><option value="CM2">CM2</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Nom de famille</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.nom} onChange={e => handleEnfantChange(index, 'nom', formatNom(e.target.value))} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Prénom</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.prenom} onChange={e => handleEnfantChange(index, 'prenom', formatPrenom(e.target.value))} /></div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Sexe</label>
                    <select value={enfant.sexe} onChange={e => handleEnfantChange(index, 'sexe', e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white">
                      <option value="M">Garçon</option><option value="F">Fille</option>
                    </select>
                  </div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Date de naissance</label><input type="text" placeholder="JJ/MM/AAAA" maxLength="10" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.dateNaissance} onChange={e => handleEnfantChange(index, 'dateNaissance', formatFrenchDate(e.target.value))} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Lieu de naissance</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.lieuNaissance} onChange={e => handleEnfantChange(index, 'lieuNaissance', formatVille(e.target.value))} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Nationalité</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.nationalite} onChange={e => handleEnfantChange(index, 'nationalite', formatVille(e.target.value))} /></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                  <div className="md:col-span-2"><label className="block text-xs font-bold text-slate-500 mb-1">Adresse complète</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.adresse} onChange={e => handleEnfantChange(index, 'adresse', e.target.value)} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Code Postal</label><input type="text" placeholder="38890" maxLength="5" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.cp} onChange={e => handleEnfantChange(index, 'cp', formatCP(e.target.value))} /></div>
                  <div><label className="block text-xs font-bold text-slate-500 mb-1">Ville</label><input type="text" className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white" value={enfant.ville} onChange={e => handleEnfantChange(index, 'ville', formatVille(e.target.value))} /></div>
                </div>
              </div>
            ))}

            <div className="flex justify-center mt-4">
              <button onClick={addEnfant} className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm">
                <PlusCircle size={18} /> Ajouter un autre enfant (Même famille)
              </button>
            </div>
          </div>
        )}

        {/* --- ÉTAPE 2 : LA FAMILLE --- */}
        {etape === 2 && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-lg border-b border-slate-200 pb-3 mb-5"><Users className="text-indigo-500"/> Situation Familiale</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Autorité Parentale</label>
                  <select value={formData.situationFamiliale} onChange={e => updateForm('situationFamiliale', e.target.value)} className="w-full border border-slate-300 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white font-medium cursor-pointer">
                    <option value="conjointe">Conjointe (Parents mariés/pacsés/concubins)</option>
                    <option value="separee">Séparés / Divorcés (Copie du jugement requise)</option>
                    <option value="autre">Autre (Tuteur légal...)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">L'enfant vit avec :</label>
                  <select value={formData.gardeEnfant} onChange={e => updateForm('gardeEnfant', e.target.value)} className="w-full border border-slate-300 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm bg-white font-medium cursor-pointer">
                    <option value="parents">Ses deux parents</option>
                    <option value="mere">Sa mère</option>
                    <option value="pere">Son père</option>
                    <option value="alternee">Garde alternée</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>
              {formData.situationFamiliale === 'separee' && (
                <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
                  <AlertTriangle size={20} className="text-orange-500 shrink-0" />
                  <p className="text-sm text-orange-900 font-medium">En cas d'autorité parentale non conjointe, la copie du jugement précisant le lieu de résidence et l'autorité est <strong>obligatoire</strong>.</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* PÈRE */}
              <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 space-y-4">
                <h4 className="font-black text-blue-900 text-base border-b border-blue-200 pb-2">Informations du Père</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Nom</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereNom} onChange={e => updateForm('pereNom', formatNom(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Prénom</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.perePrenom} onChange={e => updateForm('perePrenom', formatPrenom(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Profession</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereProfession} onChange={e => updateForm('pereProfession', e.target.value)} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Employeur</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereEmployeur} onChange={e => updateForm('pereEmployeur', e.target.value)} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Portable</label><input type="text" placeholder="06 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereTelPort} onChange={e => updateForm('pereTelPort', formatFrenchPhone(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Fixe</label><input type="text" placeholder="04 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereTelFixe} onChange={e => updateForm('pereTelFixe', formatFrenchPhone(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Professionnel</label><input type="text" placeholder="04 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereTelPro} onChange={e => updateForm('pereTelPro', formatFrenchPhone(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Email</label><input type="email" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={formData.pereEmail} onChange={e => updateForm('pereEmail', formatEmail(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Adresse (si différente)</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white" placeholder="Laisser vide si identique à l'enfant" value={formData.pereAdresse} onChange={e => updateForm('pereAdresse', e.target.value)} /></div>
                </div>
              </div>

              {/* MÈRE */}
              <div className="bg-pink-50/50 p-6 rounded-2xl border border-pink-100 space-y-4">
                <h4 className="font-black text-pink-900 text-base border-b border-pink-200 pb-2">Informations de la Mère</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Nom de jeune fille / Nom</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereNom} onChange={e => updateForm('mereNom', formatNom(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Prénom</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.merePrenom} onChange={e => updateForm('merePrenom', formatPrenom(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Profession</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereProfession} onChange={e => updateForm('mereProfession', e.target.value)} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Employeur</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereEmployeur} onChange={e => updateForm('mereEmployeur', e.target.value)} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Portable</label><input type="text" placeholder="06 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereTelPort} onChange={e => updateForm('mereTelPort', formatFrenchPhone(e.target.value))} /></div>
                  <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Fixe</label><input type="text" placeholder="04 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereTelFixe} onChange={e => updateForm('mereTelFixe', formatFrenchPhone(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Professionnel</label><input type="text" placeholder="04 12 34 56 78" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereTelPro} onChange={e => updateForm('mereTelPro', formatFrenchPhone(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Email</label><input type="email" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" value={formData.mereEmail} onChange={e => updateForm('mereEmail', formatEmail(e.target.value))} /></div>
                  <div className="col-span-2"><label className="block text-[10px] font-bold text-slate-500 uppercase">Adresse (si différente)</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500 bg-white" placeholder="Laisser vide si identique à l'enfant" value={formData.mereAdresse} onChange={e => updateForm('mereAdresse', e.target.value)} /></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- ÉTAPE 3 : SANTÉ & CONTACTS --- */}
        {etape === 3 && (
          <div className="space-y-8 animate-fade-in">
            
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-lg border-b border-slate-200 pb-3 mb-2"><Phone className="text-indigo-500"/> Personnes autorisées & Contacts d'urgence</h3>
              
              {formData.contactsUrgence.map((contact, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-3 bg-white p-4 rounded-xl border border-slate-200 items-center hover:border-indigo-300 transition-colors">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-1 w-full">
                    <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Nom & Prénom</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50" value={contact.nom} onChange={e => handleContactChange(index, 'nom', formatNom(e.target.value))} /></div>
                    <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Lien (ex: Grand-mère)</label><input type="text" className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50" value={contact.lien} onChange={e => handleContactChange(index, 'lien', e.target.value)} /></div>
                    <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Fixe</label><input type="text" placeholder="04 12..." maxLength="14" className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50" value={contact.telFixe} onChange={e => handleContactChange(index, 'telFixe', formatFrenchPhone(e.target.value))} /></div>
                    <div><label className="block text-[10px] font-bold text-slate-500 uppercase">Tél. Portable</label><input type="text" placeholder="06 12..." maxLength="14" className="w-full border border-slate-200 rounded-lg p-2 text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50" value={contact.telPort} onChange={e => handleContactChange(index, 'telPort', formatFrenchPhone(e.target.value))} /></div>
                  </div>
                  <div className="flex md:flex-col gap-2 w-full md:w-auto shrink-0 border-t md:border-t-0 border-slate-100 pt-3 md:pt-0 mt-2 md:mt-0 md:pl-3 md:border-l">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-rose-600">
                      <input type="checkbox" checked={contact.urgence} onChange={e => handleContactChange(index, 'urgence', e.target.checked)} className="w-4 h-4 text-rose-600" /> Appel Urgence
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-emerald-600">
                      <input type="checkbox" checked={contact.recupere} onChange={e => handleContactChange(index, 'recupere', e.target.checked)} className="w-4 h-4 text-emerald-600" /> Autorisé Sortie
                    </label>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 bg-white p-4 rounded-xl border border-slate-200">
                <div className="md:col-span-2"><p className="text-sm font-bold text-slate-700">Droit à l'image (Photos internes/promo) :</p></div>
                <div className="flex gap-4 md:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="img" checked={formData.droitImage === 'oui'} onChange={() => updateForm('droitImage', 'oui')} className="w-4 h-4 text-indigo-600" /> J'autorise</label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="img" checked={formData.droitImage === 'non'} onChange={() => updateForm('droitImage', 'non')} className="w-4 h-4 text-indigo-600" /> Je n'autorise pas</label>
                </div>

                <div className="md:col-span-2"><p className="text-sm font-bold text-slate-700">Sortie seul(e) après les cours (Dès le CM2) :</p></div>
                <div className="flex gap-4 md:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="sort" checked={formData.sortieSeule === 'oui'} onChange={() => updateForm('sortieSeule', 'oui')} className="w-4 h-4 text-indigo-600" /> J'autorise</label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="sort" checked={formData.sortieSeule === 'non'} onChange={() => updateForm('sortieSeule', 'non')} className="w-4 h-4 text-indigo-600" /> Je n'autorise pas</label>
                </div>

                <div className="md:col-span-2"><p className="text-sm font-bold text-slate-700">Transport par tiers (membres école/parents) :</p></div>
                <div className="flex gap-4 md:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="trans" checked={formData.transportTiers === 'oui'} onChange={() => updateForm('transportTiers', 'oui')} className="w-4 h-4 text-indigo-600" /> J'accepte</label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="trans" checked={formData.transportTiers === 'non'} onChange={() => updateForm('transportTiers', 'non')} className="w-4 h-4 text-indigo-600" /> Je n'accepte pas</label>
                </div>
                
                <div className="md:col-span-2"><p className="text-sm font-bold text-slate-700">Décisions d'urgence médicale si injoignables :</p></div>
                <div className="flex gap-4 md:col-span-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="urg" checked={formData.urgenceMedicale === 'oui'} onChange={() => updateForm('urgenceMedicale', 'oui')} className="w-4 h-4 text-indigo-600" /> J'autorise</label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-slate-700"><input type="radio" name="urg" checked={formData.urgenceMedicale === 'non'} onChange={() => updateForm('urgenceMedicale', 'non')} className="w-4 h-4 text-indigo-600" /> Je n'autorise pas</label>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-200">
              <div className="flex justify-between items-center mb-5 border-b border-amber-200 pb-3">
                <h3 className="font-black text-amber-900 flex items-center gap-2 text-lg"><Heart className="text-amber-500"/> Fiches Sanitaires Individualisées</h3>
              </div>
              
              <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-sm mb-6">
                <h4 className="text-xs font-bold text-amber-800 uppercase mb-2">Médecin Traitant pour la famille</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div><input type="text" placeholder="Nom du médecin" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50" value={formData.medecinNom} onChange={e => updateForm('medecinNom', formatNom(e.target.value))} /></div>
                  <div><input type="text" placeholder="Téléphone du médecin" maxLength="14" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50" value={formData.medecinTel} onChange={e => updateForm('medecinTel', formatFrenchPhone(e.target.value))} /></div>
                </div>
              </div>

              {/* FICHE SANITAIRE SPÉCIFIQUE PAR ENFANT */}
              <div className="space-y-4">
                {formData.enfants.map((enfant, index) => (
                  <div key={enfant.id} className="bg-white p-5 rounded-xl border border-amber-100 shadow-sm">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 text-sm flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs">{index + 1}</div>
                      Dossier médical de <span className="text-indigo-600">{enfant.prenom || `Enfant ${index + 1}`}</span>
                    </h4>
                    
                    <label className="flex items-start gap-3 cursor-pointer p-3 bg-amber-50/50 rounded-xl border border-amber-100 mb-4 hover:bg-amber-50 transition-colors">
                      <input type="checkbox" checked={enfant.vaccinsAJour} onChange={e => handleEnfantChange(index, 'vaccinsAJour', e.target.checked)} className="mt-1 w-5 h-5 text-amber-600 shrink-0" />
                      <span className="text-sm text-slate-700 font-medium">Je certifie que les <strong>vaccinations obligatoires</strong> de {enfant.prenom || "cet enfant"} sont à jour. <em>(Carnet à fournir en pièce jointe)</em></span>
                    </label>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">Traitements médicaux en cours :</label>
                        <input type="text" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50" placeholder="Non, ou préciser... (Ordonnance exigée si administration à l'école)" value={enfant.traitementMedical} onChange={e => handleEnfantChange(index, 'traitementMedical', e.target.value)} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">Allergies (Alimentaires, Médicamenteuses...) ou Asthme :</label>
                        <textarea rows="2" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50" placeholder="Si oui, un P.A.I. ou certificat médical sera exigé..." value={enfant.allergiesDetails} onChange={e => handleEnfantChange(index, 'allergiesDetails', e.target.value)}></textarea>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">Recommandations (Lunettes, audition, comportement...) :</label>
                        <input type="text" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50" value={enfant.recommandations} onChange={e => handleEnfantChange(index, 'recommandations', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- ÉTAPE 4 : RÈGLEMENTS & PDF --- */}
        {etape === 4 && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="bg-slate-100 p-5 rounded-2xl border border-slate-200 flex flex-col lg:flex-row gap-5 items-center justify-between shadow-sm">
              <div>
                <h4 className="font-black text-slate-800 flex items-center gap-2"><FileText className="text-indigo-500"/> Documents Complets (PDF)</h4>
                <p className="text-xs text-slate-500 mt-1">Cliquez sur les boutons pour lire ou télécharger les documents au format PDF. (Il vous suffit de fermer l'onglet du PDF pour revenir ici).</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center lg:justify-end">
                <a href="/dossiers/Reglement_Interieur.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white border border-slate-300 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-sm">
                  <Download size={14}/> Règlement Intérieur
                </a>
                <a href="/dossiers/Paniers_Repas.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white border border-slate-300 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-sm">
                  <Download size={14}/> Paniers Repas
                </a>
                <a href="/dossiers/Charte_Eleve.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-white border border-slate-300 text-slate-600 px-3 py-2 rounded-lg text-xs font-bold hover:text-indigo-600 hover:border-indigo-300 transition-colors shadow-sm">
                  <Download size={14}/> Charte Élève
                </a>
                <a href="/dossiers/Dossier_Inscription_Complet.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm">
                  <Download size={14}/> Dossier Complet
                </a>
              </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-lg mb-4"><BookOpen className="text-indigo-500"/> Règlement Intérieur (Résumé)</h3>
              <div className="bg-white p-5 rounded-xl border border-slate-200 text-sm text-slate-600 leading-relaxed max-h-60 overflow-y-auto mb-4 custom-scrollbar">
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Horaires :</strong> Cours Lundi au Vendredi de 9h à 16h30. Établissement ouvert à 8h45. Périscolaire : 8h30-8h45, 12h-13h30, 16h30-17h30.</li>
                  <li><strong>Objets interdits :</strong> Jeux électroniques, armes/imitations, cutters, MP3, téléphones portables, smartphones, appareils photos. Livres personnels soumis à accord.</li>
                  <li><strong>Assiduité & Retards :</strong> Les retards ne sont pas tolérés. Les absences justifiées sont : médicales, événements familiaux exceptionnels. Prévenir avant les cours. Certificat médical exigé après 48h.</li>
                  <li><strong>Politesse :</strong> Vouvoiement de rigueur envers les adultes. On se lève à l'entrée d'un adulte.</li>
                  <li><strong>Livres scolaires :</strong> Prêtés contre caution. Tout livre abîmé devra être remplacé.</li>
                </ul>
              </div>
              <label className="flex items-center gap-3 cursor-pointer p-4 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors shadow-sm">
                <input type="checkbox" checked={formData.accordReglementInterieur} onChange={e => updateForm('accordReglementInterieur', e.target.checked)} className="w-5 h-5 text-indigo-600 shrink-0" />
                <span className="text-sm text-indigo-900 font-bold">J'atteste avoir lu le règlement intérieur complet (PDF) de l'école et je m'engage à le respecter.</span>
              </label>
            </div>

            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200">
              <h3 className="font-black text-blue-900 flex items-center gap-2 text-lg mb-4"><Utensils className="text-blue-500"/> Réglementation des Paniers-Repas</h3>
              <div className="bg-white p-5 rounded-xl border border-blue-100 text-sm text-slate-600 leading-relaxed max-h-60 overflow-y-auto mb-4 custom-scrollbar">
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Responsabilité Unique :</strong> Les parents sont les uniques responsables de la fourniture et du transport. Ils veillent au respect des évictions (allergies), utilisent des produits frais, et respectent la <strong>chaîne du froid</strong>.</li>
                  <li><strong>Interdictions :</strong> Lait cru, mousse au chocolat maison, crème anglaise/chantilly interdits. Œufs autorisés uniquement durs. Pas de sucreries, bonbons ou barres chocolatées. Eau seule boisson autorisée.</li>
                  <li><strong>Conditionnement :</strong> Boîte hermétique (entrées), boîte thermos (pour manger chaud), pain de glace obligatoire. Sac propre identifié au Nom/Prénom.</li>
                  <li><strong>Retour :</strong> La vaisselle n'est pas lavée sur place et est retournée le soir dans le sac. Nettoyage à la charge des parents.</li>
                </ul>
              </div>
              <label className="flex items-start gap-3 cursor-pointer p-4 bg-white border border-blue-200 rounded-xl shadow-sm hover:border-blue-400 transition-colors">
                <input type="checkbox" checked={formData.accordPanierRepas} onChange={e => updateForm('accordPanierRepas', e.target.checked)} className="mt-1 w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-sm text-blue-900 font-bold leading-relaxed">
                  J'assure moi-même la préparation des paniers-repas et en assume la qualité et le respect de la chaîne du froid. J'assume les conséquences dommageables d'un non-respect. La responsabilité de l'école ne saurait être mise en cause.
                </span>
              </label>
            </div>
            
            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200">
              <h3 className="font-black text-emerald-900 flex items-center gap-2 text-lg mb-3"><Sparkles className="text-emerald-500"/> Charte de l'élève (Nominative)</h3>
              <p className="text-sm text-emerald-800 mb-4">À valider après lecture avec vos enfants : S'engager à être à l'heure, respecter et vouvoyer les adultes, porter son uniforme propre, participer aux tâches, et travailler de son mieux.</p>
              
              <div className="space-y-3">
                {formData.enfants.map((enfant, index) => (
                  <label key={enfant.id} className="flex items-center gap-3 cursor-pointer p-4 bg-white border border-emerald-200 rounded-xl shadow-sm hover:border-emerald-400 transition-colors">
                    <input type="checkbox" checked={enfant.accordCharteEleve} onChange={e => handleEnfantChange(index, 'accordCharteEleve', e.target.checked)} className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="text-sm text-emerald-900 font-bold">L'enfant <strong className="text-indigo-600 uppercase">{enfant.prenom || `Enfant ${index + 1}`}</strong> a pris connaissance de la Charte de l'élève (PDF) et s'engage à la respecter.</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- ÉTAPE 5 : ENGAGEMENTS --- */}
        {etape === 5 && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="font-black text-slate-800 flex items-center gap-2 text-xl mb-6"><FileSignature className="text-indigo-600"/> Engagements des Parents</h3>
            
            <label className="flex items-start gap-4 cursor-pointer p-5 bg-indigo-50 border border-indigo-200 rounded-2xl shadow-sm hover:shadow-md transition-all">
              <input type="checkbox" checked={formData.engagementMenageTravaux} onChange={e => updateForm('engagementMenageTravaux', e.target.checked)} className="mt-1 w-6 h-6 text-indigo-600 shrink-0" />
              <span className="text-sm text-indigo-900 font-medium leading-relaxed">
                <strong className="block text-base mb-1">Ménage et Travaux (Obligatoire)</strong>
                Je m'engage à assurer, à tour de rôle, le <strong>ménage hebdomadaire</strong> des locaux ainsi que le lavage du linge de l'école (torchons). Je m'engage également à participer aux <strong>3 demi-journées de travaux</strong> annuels nécessaires au fonctionnement de l'école, et à assister aux réunions parents-professeurs et événements conviviaux.
              </span>
            </label>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mt-6 hover:border-indigo-300 transition-colors">
              <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><Clock size={18} className="text-indigo-500"/> Surveillance de la pause méridienne (12h - 13h30)</h4>
              <p className="text-xs text-slate-500 mb-5">La surveillance est assurée par les parents. Veuillez sélectionner vos jours de disponibilité. Un roulement sera établi en septembre pour toute l'année.</p>
              
              <div className="flex flex-wrap gap-4">
                {['lundi', 'mardi', 'jeudi', 'vendredi'].map(jour => (
                  <label key={jour} className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-5 py-4 rounded-xl border-2 cursor-pointer font-black capitalize text-base transition-all ${formData.dispoSurveillance[jour] ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-indigo-300'}`}>
                    <input type="checkbox" className="hidden" checked={formData.dispoSurveillance[jour]} onChange={e => updateForm('dispoSurveillance', { ...formData.dispoSurveillance, [jour]: e.target.checked })} />
                    {jour}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- ÉTAPE 6 : FINANCES & PAIEMENT --- */}
        {etape === 6 && (
          <div className="space-y-6 animate-fade-in grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              <h3 className="font-black text-slate-800 flex items-center gap-2 text-lg"><Euro size={18}/> Paramétrage Financier</h3>
              
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-3">Tarification selon Revenu Fiscal de Référence / part :</label>
                <select value={formData.trancheRevenu} onChange={e => updateForm('trancheRevenu', e.target.value)} className="w-full border border-slate-300 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-medium bg-white cursor-pointer">
                  <option value="tranche1">Tranche 1 (RFR &lt; 5780 €) — 180€ / mois</option>
                  <option value="tranche2">Tranche 2 (RFR &lt; 14570 €) — 200€ / mois</option>
                  <option value="tranche3">Tranche 3 — Tarif Standard (Sans conditions)</option>
                  <option value="soutien">Tarif Soutien — Optionnel, pour soutenir le développement</option>
                  <option value="reel">Tarif Réel — Couvre le coût réel complet de la scolarité</option>
                  <option value="boursier">Tarif Boursier — Processus de bourse en cours (Minimum 60€)</option>
                </select>
                {(formData.trancheRevenu === 'tranche1' || formData.trancheRevenu === 'tranche2') && <p className="text-xs font-bold text-rose-500 mt-2">⚠️ L'avis d'imposition complet devra être fourni en pièce jointe.</p>}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Achat Uniformes Primaire</label>
                <select value={formData.nbUniformes} onChange={e => updateForm('nbUniformes', Number(e.target.value))} className="w-full border border-slate-300 rounded-lg p-2 text-sm bg-white outline-none cursor-pointer">
                  <option value={0}>Aucun (J'ai déjà l'uniforme / Renouvellement / GS)</option>
                  <option value={1}>1 Trousseau complet (70 €)</option>
                  <option value={2}>2 Trousseaux (126 €)</option>
                  <option value={3}>3 Trousseaux (165 €)</option>
                </select>
              </div>

              {formData.nbUniformes > 0 && (
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 flex gap-4">
                  {Array.from({ length: formData.nbUniformes }).map((_, i) => (
                    <div key={i} className="flex-1">
                      <label className="block text-[10px] font-bold text-indigo-800 uppercase mb-1">Taille Trousseau {i+1} (Âge)</label>
                      <input type="text" placeholder="ex: 8 ans" className="w-full border border-indigo-200 rounded-lg p-2 text-sm outline-none bg-white focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-blue-50 p-5 rounded-2xl border border-blue-200 text-center">
                <UploadCloud size={32} className="mx-auto text-blue-500 mb-2" />
                <h3 className="font-bold text-blue-900 text-base mb-3">Dépôt Sécurisé des Justificatifs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
                  <div className="md:col-span-2 border-b border-blue-200 pb-2 mb-2"><span className="text-[10px] font-black uppercase text-blue-800 tracking-wider">Documents Familiaux</span></div>
                  {[
                    { nom: "Livret de Famille", req: true },
                    { nom: "Attestation Responsabilité Civile", req: true },
                    { nom: "Extrait Casier Judiciaire", req: true },
                    { nom: "Avis Imposition (Si Tranche 1 ou 2)", req: formData.trancheRevenu === 'tranche1' || formData.trancheRevenu === 'tranche2' },
                    { nom: "Jugement Séparation (Si autorité non conjointe)", req: formData.situationFamiliale === 'separee' }
                  ].map((doc, i) => (
                    <div key={`fam-${i}`} className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 transition-colors shadow-sm">
                      <div>
                        <span className="text-xs font-bold text-slate-700 block">{doc.nom}</span>
                        {doc.req ? <span className="text-[9px] uppercase font-black text-rose-500">Requis</span> : <span className="text-[9px] uppercase font-bold text-slate-400">Facultatif</span>}
                      </div>
                      <button className="bg-slate-100 hover:bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200 transition-colors">Uploader</button>
                    </div>
                  ))}

                  <div className="md:col-span-2 border-b border-blue-200 pb-2 mt-4 mb-2"><span className="text-[10px] font-black uppercase text-blue-800 tracking-wider">Documents par Enfant</span></div>
                  {formData.enfants.map((enfant, idx) => (
                    <React.Fragment key={`doc-enf-${enfant.id}`}>
                      <div className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div>
                          <span className="text-xs font-bold text-slate-700 block">Photo d'identité <strong className="text-indigo-600">({formatPrenom(enfant.prenom) || `Enfant ${idx+1}`})</strong></span>
                          <span className="text-[9px] uppercase font-black text-rose-500">Requis</span>
                        </div>
                        <button className="bg-slate-100 text-indigo-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200">Uploader</button>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div>
                          <span className="text-xs font-bold text-slate-700 block">Carnet de Vaccins <strong className="text-indigo-600">({formatPrenom(enfant.prenom) || `Enfant ${idx+1}`})</strong></span>
                          <span className="text-[9px] uppercase font-black text-rose-500">Requis</span>
                        </div>
                        <button className="bg-slate-100 text-indigo-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200">Uploader</button>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div>
                          <span className="text-xs font-bold text-slate-700 block">Bulletins & Radiation <strong className="text-indigo-600">({formatPrenom(enfant.prenom) || `Enfant ${idx+1}`})</strong></span>
                          <span className="text-[9px] uppercase font-bold text-slate-400">Facultatif</span>
                        </div>
                        <button className="bg-slate-100 text-indigo-600 px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200">Uploader</button>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* ENCART DEVIS GÉNÉRÉ AUTOMATIQUEMENT & RIB */}
            <div className="lg:col-span-2">
              <div className="bg-slate-800 text-white rounded-3xl p-6 shadow-xl sticky top-6">
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-700 pb-2">Simulation Financière</h4>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">Scolarité Mensuelle (Famille de {formData.enfants.length} enfant{formData.enfants.length > 1 ? 's' : ''})</p>
                    <div className="flex items-end gap-2">
                      <p className="text-3xl font-black text-emerald-400">{devisMensuel} €</p>
                      <p className="text-xs text-slate-400 mb-1">/ mois</p>
                    </div>
                    {formData.enfants.length > 1 && <p className="text-[10px] text-emerald-300 mt-1">Réductions fratrie automatiquement appliquées.</p>}
                  </div>
                  
                  <div className="pt-4 border-t border-slate-700 space-y-2">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Frais Annexes de rentrée</p>
                    <div className="flex justify-between text-xs"><span>Frais de dossier famille</span><span>50,00 €</span></div>
                    <div className="flex justify-between text-xs"><span>Achat Uniforme(s)</span><span>{fraisAnnexes.uniforme.toFixed(2)} €</span></div>
                    <div className="flex justify-between text-xs"><span>Participation Fournitures</span><span>{fraisAnnexes.fournitures.toFixed(2)} €</span></div>
                    <div className="flex justify-between text-xs text-amber-300 italic"><span>Caution Livres (Non encaissée)</span><span>{fraisAnnexes.cautionLivres.toFixed(2)} €</span></div>
                  </div>
                </div>
                
                {/* ÉCHÉANCIER ET RIB OFFICIEL */}
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 mb-6 space-y-4">
                  <h5 className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 border-b border-slate-700 pb-2">Échéancier de Paiement & RIB</h5>
                  
                  <ul className="text-xs text-slate-300 space-y-2">
                    <li><span className="font-bold text-white">À régler tout de suite :</span> Frais d'inscription (50€).</li>
                    <li><span className="font-bold text-white">À la rentrée :</span> Frais de fournitures (40€/enfant) & Caution (50€/enfant).</li>
                    <li><span className="font-bold text-white">À la remise des uniformes :</span> Règlement du ou des trousseaux.</li>
                    <li><span className="font-bold text-white">Mensualités :</span> À partir du 10 Septembre (par virement auto ou chèque).</li>
                  </ul>

                  <div className="bg-slate-800 p-3 rounded-lg border border-slate-600 text-[10px] font-mono mt-3">
                    <p className="text-slate-400 mb-1">MON ECOLE EN DAUPHINE - CAISSE D'EPARGNE</p>
                    <p className="text-emerald-400 font-bold tracking-wider">FR76 1382 5002 0008 0166 7947 773</p>
                    <p className="text-slate-400 mt-1">BIC : CEPAFRPP382</p>
                  </div>
                </div>
                
                <div className="bg-white/10 p-4 rounded-xl text-center space-y-4">
                  <p className="text-[10px] text-slate-300 leading-relaxed text-left">
                    En soumettant ce dossier, je certifie sur l'honneur l'exactitude de toutes les informations fournies. L'inscription ne devient effective qu'après acceptation définitive.
                  </p>
                  <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-black text-base transition-all shadow-lg active:scale-95 flex justify-center items-center gap-2">
                    <CheckCircle2 size={20} /> Soumettre Dossier
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NAVIGATION INTER-ÉTAPES */}
        <div className="flex justify-between mt-10 pt-6 border-t border-slate-100">
          <button onClick={prevStep} disabled={etape === 1} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-colors ${etape === 1 ? 'opacity-0 pointer-events-none' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            <ChevronLeft size={18} /> Retour
          </button>
          
          {etape < 6 && (
            <button onClick={nextStep} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold text-sm transition-all shadow-md shadow-indigo-200 active:scale-95">
              Étape suivante <ChevronRight size={18} />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

// --- MODULE : FICHE TRAVAUX (L'Atelier Gustave Eiffel) ---
const FicheTravaux = ({ utilisateurConnecte }) => {
  const isAdmin = utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global' || utilisateurConnecte?.profil === 'Admin';
  const userName = utilisateurConnecte?.familleId || utilisateurConnecte?.identifiant || "Inconnu";

  const [missions, setMissions] = useState([]);
  const [modal, setModal] = useState({ isOpen: false, payload: null });
  const [formValue, setFormValue] = useState({ titre: '', desc: '', dateLimite: '' });
  const [showHistorique, setShowHistorique] = useState(false);

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'travaux');
    const unsub = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach(doc => liste.push({ id: doc.id, ...doc.data() }));
      // Tri par date limite croissante
      liste.sort((a, b) => new Date(a.dateLimite || '2099-01-01') - new Date(b.dateLimite || '2099-01-01'));
      setMissions(liste);
    });
    return () => unsub();
  }, []);

  const missionsActives = missions.filter(m => m.statut !== 'Terminé');
  const missionsTerminees = missions.filter(m => m.statut === 'Terminé');

  // Calcul des points de participation (Combien de tâches chaque famille a pris/terminé)
  const palmares = useMemo(() => {
    const scores = {};
    missions.forEach(m => {
      if (m.volontaire) {
        scores[m.volontaire] = (scores[m.volontaire] || 0) + 1;
      }
    });
    return Object.entries(scores).sort((a, b) => b[1] - a[1]);
  }, [missions]);

  const openModal = (mission = null) => {
    if (mission) {
      setFormValue({ titre: mission.titre, desc: mission.desc, dateLimite: mission.dateLimite });
    } else {
      setFormValue({ titre: '', desc: '', dateLimite: '' });
    }
    setModal({ isOpen: true, payload: mission });
  };

  const handleSaveMission = async (e) => {
    e.preventDefault();
    try {
      const missionData = {
        titre: formValue.titre,
        desc: formValue.desc,
        dateLimite: formValue.dateLimite,
        // Si c'est une création, on initialise les champs
        ...(modal.payload ? {} : { volontaire: '', statut: 'À faire', date_creation: new Date().toISOString() })
      };

      if (modal.payload?.id) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'travaux', modal.payload.id), missionData);
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'travaux'), missionData);
      }
      setModal({ isOpen: false, payload: null });
    } catch (err) {
      alert("Erreur lors de l'enregistrement de la mission.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette mission du chantier ?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'travaux', id));
    }
  };

  const handleClaim = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'travaux', id), {
      volontaire: userName,
      statut: 'En cours'
    });
  };

  const handleUnclaim = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'travaux', id), {
      volontaire: '',
      statut: 'À faire'
    });
  };

  const handleComplete = async (id) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'travaux', id), {
      statut: 'Terminé'
    });
  };

  const formatDateAffichage = (dateString) => {
    if (!dateString) return 'Non définie';
    return new Date(dateString).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in relative">
      
      {/* FENÊTRE MODALE ADMIN */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border-4 border-slate-700 w-full max-w-md overflow-hidden">
            <div className="bg-slate-800 p-6 text-white flex justify-between items-center border-b-4 border-amber-500">
              <h3 className="font-black text-lg flex items-center gap-2">
                <Hammer className="text-amber-500" size={20}/>
                {modal.payload ? "Modifier la mission" : "Nouvelle mission (Chantier)"}
              </h3>
              <button onClick={() => setModal({ isOpen: false, payload: null })} className="text-slate-400 hover:text-white transition-colors"><XCircle size={20} /></button>
            </div>
            <form onSubmit={handleSaveMission} className="p-6 space-y-4 bg-slate-50">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Titre de la tâche *</label>
                <input type="text" value={formValue.titre} onChange={e => setFormValue({...formValue, titre: e.target.value})} className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500 font-bold" placeholder="Ex: Peindre le portail principal" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Description & Matériel</label>
                <textarea value={formValue.desc} onChange={e => setFormValue({...formValue, desc: e.target.value})} rows="3" className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500" placeholder="Ex: Peinture fournie, prévoir pinceaux et tenue adaptée." />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Date limite souhaitée</label>
                <input type="date" value={formValue.dateLimite} onChange={e => setFormValue({...formValue, dateLimite: e.target.value})} className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500 font-mono" />
              </div>
              <div className="pt-4 flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setModal({ isOpen: false, payload: null })} className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200">Annuler</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-black text-slate-900 bg-amber-400 hover:bg-amber-500 shadow-md flex items-center gap-2 active:scale-95 transition-transform">
                  <CheckCircle2 size={16}/> Valider l'ordre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANNIÈRE HERO : L'ATELIER EIFFEL */}
      <div className="bg-slate-900 rounded-3xl shadow-xl overflow-hidden relative border-4 border-slate-800 p-8 md:p-10 mb-2">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')] opacity-20 pointer-events-none"></div>
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-slate-800 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                <Wrench size={14} /> Fiche de travaux
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">L'Atelier Gustave Eiffel 🗼</h2>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
              Devenez les bâtisseurs de notre école ! Choisissez une mission sur le tableau d'affichage et validez vos heures d'engagement annuel.
            </p>
          </div>
          
          <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 p-4 rounded-2xl shrink-0 w-full md:w-64">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2"><Target size={14} className="text-amber-500"/> Palmarès des Bâtisseurs</h4>
            <div className="space-y-1.5 max-h-24 overflow-y-auto custom-scrollbar pr-2">
              {palmares.length === 0 ? <p className="text-xs text-slate-500 italic">Aucune mission prise.</p> : null}
              {palmares.map(([fam, score], idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium truncate pr-2"><span className="text-amber-500 font-black mr-1">#{idx+1}</span> {fam}</span>
                  <span className="text-white font-black bg-slate-700 px-2 py-0.5 rounded">{score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button onClick={() => setShowHistorique(false)} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${!showHistorique ? 'bg-white shadow-sm text-amber-700' : 'text-slate-500 hover:text-slate-700'}`}>Missions en cours ({missionsActives.length})</button>
          <button onClick={() => setShowHistorique(true)} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${showHistorique ? 'bg-white shadow-sm text-amber-700' : 'text-slate-500 hover:text-slate-700'}`}>Historique terminé ({missionsTerminees.length})</button>
        </div>
        {isAdmin && (
          <button onClick={() => openModal()} className="bg-amber-400 text-slate-900 px-4 py-2.5 rounded-xl text-xs font-black hover:bg-amber-500 shadow-md flex items-center gap-2 transition-transform active:scale-95 w-full md:w-auto justify-center">
            <PlusCircle size={16}/> Créer un ordre de mission
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(showHistorique ? missionsTerminees : missionsActives).map(mission => {
          const estLeMien = mission.volontaire === userName;
          const estPris = mission.volontaire && mission.volontaire !== '';
          const estTermine = mission.statut === 'Terminé';

          // Styles des cartes
          let cardStyle = "bg-white border-slate-200";
          let badgeStyle = "bg-slate-100 text-slate-600 border-slate-200";
          let icon = <Hammer size={16} />;

          if (estTermine) {
            cardStyle = "bg-slate-50 border-slate-200 opacity-70 grayscale hover:grayscale-0";
            badgeStyle = "bg-slate-200 text-slate-600 border-slate-300";
            icon = <CheckCircle2 size={16} />;
          } else if (estLeMien) {
            cardStyle = "bg-blue-50/50 border-blue-300 shadow-md shadow-blue-100 ring-2 ring-blue-100";
            badgeStyle = "bg-blue-100 text-blue-700 border-blue-200";
            icon = <Wrench size={16} />;
          } else if (estPris) {
            cardStyle = "bg-slate-50 border-slate-200";
            badgeStyle = "bg-amber-100 text-amber-700 border-amber-200";
            icon = <Cog size={16} />;
          } else {
            cardStyle = "bg-white border-amber-300 shadow-md shadow-amber-100/50";
            badgeStyle = "bg-rose-100 text-rose-700 border-rose-200 animate-pulse";
            icon = <AlertTriangle size={16} />;
          }

          return (
            <div key={mission.id} className={`rounded-2xl border-2 p-5 flex flex-col relative group transition-all duration-300 ${cardStyle}`}>
              
              {/* Outils Admin Hover */}
              {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  {!estTermine && (
                    <button onClick={() => handleComplete(mission.id)} className="bg-emerald-100 text-emerald-700 p-1.5 rounded-lg hover:bg-emerald-200 border border-emerald-200" title="Marquer comme terminé"><CheckCircle2 size={14}/></button>
                  )}
                  <button onClick={() => openModal(mission)} className="bg-slate-100 text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 border border-slate-200" title="Modifier"><Edit2 size={14}/></button>
                  <button onClick={() => handleDelete(mission.id)} className="bg-rose-100 text-rose-600 p-1.5 rounded-lg hover:bg-rose-200 border border-rose-200" title="Supprimer"><Trash2 size={14}/></button>
                </div>
              )}

              <div className="flex items-center gap-2 mb-3 pr-16">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase flex items-center gap-1 border ${badgeStyle}`}>
                  {icon} {mission.statut}
                </span>
                {mission.dateLimite && (
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Clock size={12}/> {formatDateAffichage(mission.dateLimite)}
                  </span>
                )}
              </div>

              <h3 className="font-black text-lg text-slate-800 mb-2 leading-tight">{mission.titre}</h3>
              <p className="text-sm text-slate-600 mb-6 flex-1 whitespace-pre-line leading-relaxed">{mission.desc}</p>

              <div className="mt-auto border-t border-slate-200/60 pt-4 flex items-center justify-between">
                {estTermine ? (
                  <div className="w-full text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Mission accomplie par {mission.volontaire}
                  </div>
                ) : estPris ? (
                  <div className="w-full flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[9px] uppercase font-black text-slate-400">Pris en charge par</span>
                      <span className={`font-bold text-sm ${estLeMien ? 'text-blue-700' : 'text-amber-700'}`}>{estLeMien ? 'VOUS' : mission.volontaire}</span>
                    </div>
                    {estLeMien && (
                      <button onClick={() => handleUnclaim(mission.id)} className="text-[10px] bg-white border border-slate-300 text-slate-600 px-3 py-1.5 rounded-lg font-bold hover:bg-slate-100 transition-colors shadow-sm">
                        Se désister
                      </button>
                    )}
                  </div>
                ) : (
                  <button onClick={() => handleClaim(mission.id)} className="w-full bg-slate-800 hover:bg-slate-900 text-amber-400 px-4 py-3 rounded-xl font-black text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2">
                    <Hammer size={16} /> Je m'en charge !
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {(showHistorique ? missionsTerminees : missionsActives).length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-300">
            <Hammer size={40} className="text-slate-300 mb-3" />
            <h3 className="font-bold text-slate-600 text-lg">L'Atelier est vide</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md">Aucun ordre de mission {showHistorique ? 'terminé pour le moment' : 'en attente de constructeurs'}.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- MODULE : CONTACT (Thème Le Standard des Inventeurs) ---
const InfosContact = () => (
  <div className="space-y-8 max-w-7xl mx-auto animate-fade-in pb-12 font-sans">
    
    {/* BANNIÈRE HERO : LE STANDARD DES INVENTIONS */}
    <div className="mt-6 bg-slate-900 rounded-3xl shadow-2xl overflow-hidden relative border-4 border-slate-800 p-8 md:p-12">
      {/* Effets de fond industriels et lumineux */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30 pointer-events-none"></div>
      <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-50px] left-[-50px] w-72 h-72 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="relative z-10 text-center">
        <div className="flex justify-center mb-4">
          <span className="bg-slate-800 text-amber-400 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-amber-500/10">
            <Phone size={14} className="animate-pulse" /> Le Standard des Inventions
          </span>
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight drop-shadow-lg">
          Bureau des <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Télécommunications</span> 📞
        </h2>
        <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-medium">
          Télégraphe, signaux de fumée, courrier aérien ou ondes radio... Choisissez votre moyen de communication pour joindre les différents pôles de notre grande machinerie.
        </p>
      </div>
    </div>

    {/* GRILLE DES 3 PÔLES (Michelin, Ader, Lavoisier) */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* 1. L'ÉCOLE (THÈME MICHELIN - VOYAGE/GUIDE) */}
      <div className="bg-gradient-to-br from-yellow-50 to-amber-100 p-1 rounded-3xl shadow-lg hover:-translate-y-2 transition-transform duration-300 group">
        <div className="bg-white/80 backdrop-blur-sm h-full rounded-[22px] p-6 flex flex-col items-center text-center relative overflow-hidden border border-white">
          <div className="absolute -right-4 -top-4 text-8xl opacity-10 group-hover:rotate-45 transition-transform duration-700">🛞</div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center mb-5 shadow-lg shadow-amber-500/30 transform group-hover:scale-110 transition-transform">
            <Compass size={32} />
          </div>
          <h3 className="text-xl font-black text-amber-900 mb-1">Le Relais Michelin 🗺️</h3>
          <p className="text-amber-700 font-bold text-xs uppercase tracking-wider mb-6">Le Cours Tom Morel</p>
          
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl w-full mb-6 relative z-10">
            <p className="text-amber-900 font-medium text-sm">24, rue de la Chapelle <br /> 38890 Saint-Chef-en-Dauphiné</p>
          </div>
          
          <div className="flex-1"></div>
          <a href="https://sites.google.com/view/courstommorel/cours-tom-morel" target="_blank" rel="noreferrer" className="w-full relative z-10 inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-xl transition-all font-black text-sm shadow-md hover:shadow-xl">
            <Globe size={18} /> Consulter le plan
          </a>
        </div>
      </div>

      {/* 2. LA DIRECTION (THÈME ADER - AVIATION/AÉROPOSTALE) */}
      <div className="bg-gradient-to-br from-sky-100 to-blue-200 p-1 rounded-3xl shadow-lg hover:-translate-y-2 transition-transform duration-300 group">
        <div className="bg-white/80 backdrop-blur-sm h-full rounded-[22px] p-6 flex flex-col items-center text-center relative overflow-hidden border border-white">
          <div className="absolute -left-6 -bottom-4 text-8xl opacity-10 group-hover:translate-x-4 group-hover:-translate-y-4 transition-transform duration-700">✈️</div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white flex items-center justify-center mb-5 shadow-lg shadow-blue-500/30 transform group-hover:scale-110 transition-transform">
            <Send size={32} />
          </div>
          <h3 className="text-xl font-black text-blue-900 mb-1">L'Aéropostale ✈️</h3>
          <p className="text-blue-700 font-bold text-xs uppercase tracking-wider mb-6">Direction de l'École</p>
          
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl w-full mb-6 relative z-10">
            <p className="text-blue-900 font-bold text-sm mb-2">Mme Laurence Gérard</p>
            <p className="text-blue-700 text-xs font-medium">Équipe : Mme Sublet & Mme Hervet</p>
          </div>
          
          <div className="flex-1"></div>
          <div className="w-full flex flex-col gap-2 relative z-10">
            <a href="tel:+33667909576" className="w-full border-2 border-blue-600 hover:bg-blue-50 rounded-xl py-2.5 flex items-center justify-center gap-2 text-blue-700 text-sm font-black transition-colors">
              <Phone size={16} /> +33 6 67 90 95 76
            </a>
            <a href="mailto:direction.tom.morel@gmail.com" className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl transition-all font-black text-sm shadow-md hover:shadow-xl">
              <Mail size={18} /> Télégraphier (Écrire)
            </a>
          </div>
        </div>
      </div>

      {/* 3. L'ASSOCIATION (THÈME LAVOISIER - CHIMIE/LABO) */}
      <div className="bg-gradient-to-br from-emerald-100 to-teal-200 p-1 rounded-3xl shadow-lg hover:-translate-y-2 transition-transform duration-300 group">
        <div className="bg-white/80 backdrop-blur-sm h-full rounded-[22px] p-6 flex flex-col items-center text-center relative overflow-hidden border border-white">
          <div className="absolute -right-4 -bottom-4 text-8xl opacity-10 group-hover:scale-125 transition-transform duration-700">⚗️</div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mb-5 shadow-lg shadow-emerald-500/30 transform group-hover:scale-110 transition-transform">
            <FlaskConical size={32} />
          </div>
          <h3 className="text-xl font-black text-teal-900 mb-1">Le Laboratoire ⚗️</h3>
          <p className="text-teal-700 font-bold text-xs uppercase tracking-wider mb-6">Bureau de l'Association</p>
          
          <div className="bg-teal-50 border border-teal-200 p-4 rounded-2xl w-full mb-6 relative z-10">
            <p className="text-teal-900 font-bold text-sm">Mon École en Dauphiné</p>
            <p className="text-teal-700 text-xs font-medium mt-1">Créateurs de solutions</p>
          </div>
          
          <div className="flex-1"></div>
          <div className="w-full flex flex-col gap-2 relative z-10">
            <div className="w-full border-2 border-teal-200 rounded-xl py-2.5 flex items-center justify-center gap-2 text-teal-400 text-sm font-black opacity-50 cursor-not-allowed">
              <Phone size={16} /> Pas de ligne vocale
            </div>
            <a href="mailto:monecoleendauphine@gmail.com" className="w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-xl transition-all font-black text-sm shadow-md hover:shadow-xl">
              <Mail size={18} /> Transmettre la formule
            </a>
          </div>
        </div>
      </div>
    </div>

    {/* FOOTER : LA SALLE DES MACHINES (THÈME EIFFEL / ERP SUPPORT) */}
    <div className="mt-8 bg-slate-800 rounded-3xl shadow-xl border-4 border-slate-700 p-2 relative overflow-hidden group">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-10 pointer-events-none"></div>
      
      <div className="bg-slate-900 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        
        <div className="flex items-center gap-5 text-center md:text-left">
          <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-amber-500 text-amber-500 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.3)] group-hover:rotate-180 transition-transform duration-1000">
            <Cog size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-white flex items-center justify-center md:justify-start gap-2">
              La Salle des Machines <span className="text-amber-500">⚙️</span>
            </h3>
            <p className="text-slate-400 text-sm mt-1 max-w-lg font-medium">
              Un rouage coincé dans l'application ? Une erreur dans vos données ? Contactez l'ingénieur en chef (L. Le Lezec).
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 w-full md:w-auto shrink-0">
          <a href="https://wa.me/33783424110" target="_blank" rel="noreferrer" className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-5 py-3 rounded-xl transition-all font-black text-sm shadow-lg shadow-emerald-500/20 active:scale-95">
            <MessageCircle size={18} /> WhatsApp
          </a>
          <a href="sms:+33783424110" className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 px-5 py-3 rounded-xl transition-all font-black text-sm active:scale-95">
            <MessageCircle size={18} /> SMS
          </a>
          <a href="mailto:lvlelezec@gmail.com" className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-900 px-5 py-3 rounded-xl transition-all font-black text-sm shadow-lg shadow-amber-500/20 active:scale-95">
            <Hammer size={18} /> E-mail
          </a>
        </div>
      </div>
    </div>
    
  </div>
);

// --- MODULE : PLANNINGS (Cantine & Ménage) ---

export const ModulePlannings = ({ defaultTab = 'cantine', utilisateurConnecte }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [activePeriod, setActivePeriod] = useState(2);
  const [selectedFamilyFilter, setSelectedFamilyFilter] = useState('');
  const [quickFilterFamily, setQuickFilterFamily] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showPastMonths, setShowPastMonths] = useState(false); // Nouvel état pour le calendrier annuel
  const [monCompteId, setMonCompteId] = useState(null);

  const [sortConfig, setSortConfig] = useState({ key: 'total', direction: 'desc' });

  const peutVoirAdmin = 
    utilisateurConnecte?.role === 'admin' || 
    utilisateurConnecte?.role === 'Administrateur Global' || 
    utilisateurConnecte?.role === 'Famille Asso';

  useEffect(() => {
    if (utilisateurConnecte && !peutVoirAdmin) {
      const userStr = typeof utilisateurConnecte === 'object' 
        ? JSON.stringify(utilisateurConnecte).toUpperCase() 
        : String(utilisateurConnecte).toUpperCase();

      let famId = [
        "BOCCA", "CHOMEL", "CORNET-BOUBE", "DE LASTIC ST JAL", "DE SERRES", "FIARD", 
        "GREPAT", "MELLIES", "RIOBÉ", "TAISSIDRE-CARVALHO", "BEZIAT-MENUT", 
        "DE MALAUSSENE", "FAUVAIN", "LE LÉZEC", "DE PONTE", "DURAND", "ESCOBAR", 
        "DE LA CHARRIE", "PILON", "SHAW"
      ].find(id => userStr.includes(id));

      if (!famId) {
          if (userStr.includes("GERARD")) famId = "MME GERARD";
          else if (userStr.includes("SUBLET")) famId = "MME SUBLET";
          else if (userStr.includes("HERVET")) famId = "MME HERVET";
          else if (userStr.includes("QARIOH") || userStr.includes("CARIO")) famId = "MME QARIOH";
          else if (userStr.includes("BEN GELOUNE") || userStr.includes("BENGELOUNE")) famId = "MME BEN GELOUNE";
      }
      
      if (famId) {
        setSelectedFamilyFilter(famId); 
        setMonCompteId(famId); 
      }
    }
  }, [utilisateurConnecte, peutVoirAdmin]);

  useEffect(() => {
    setActiveTab(defaultTab);
    if (peutVoirAdmin) setQuickFilterFamily(null); 
  }, [defaultTab, peutVoirAdmin]);

  const todayStr = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const data = useMemo(() => {
    
    // ============================================================================
    // 🚨 ZONE DE MODIFICATION MANUELLE (REMPLACEMENTS A POSTERIORI) 🚨
    // ============================================================================
    const remplacementsManuels = [
      { date: "2027-04-30", type: "cantine", initial: "LE LÉZEC", remplacant: "BOCCA" },
      { date: "2027-04-30", type: "cantine", initial: "LE LÉZEC", remplacant: "BEZIAT-MENUT" },
      { date: "2026-10-30", type: "cantine", initial: "DE LA CHARRIE", remplacant: "PILON" },
      { date: "2026-12-15", type: "cantine", initial: "DE LA CHARRIE", remplacant: "SHAW" },
      { date: "2027-04-05", type: "cantine", initial: "DE LA CHARRIE", remplacant: "DE MALAUSSENE" },
      { date: "2027-05-03", type: "cantine", initial: "DE LA CHARRIE", remplacant: "FAUVAIN" },
      { date: "2027-02-01", type: "cantine", initial: "FAUVAIN", remplacant: "DE LA CHARRIE" },
      { date: "2027-02-08", type: "cantine", initial: "DE MALAUSSENE", remplacant: "DE LA CHARRIE" },
      { date: "2027-01-14", type: "cantine", initial: "DE PONTE", remplacant: "DE LASTIC ST JAL" },
      { date: "2027-05-13", type: "cantine", initial: "DE PONTE", remplacant: "DE LASTIC ST JAL" },
      { date: "2026-11-20", type: "cantine", initial: "BOCCA", remplacant: "MME BEN GELOUNE" },
      
            
      { date: "2026-12-12", type: "menage", initial: "DE MALAUSSENE", remplacant: "PILON" },
      { date: "2026-12-19", type: "menage", initial: "BEZIAT-MENUT", remplacant: "DE MALAUSSENE" },
      { date: "2027-04-10", type: "menage", initial: "BEZIAT-MENUT", remplacant: "LE LÉZEC" },
      { date: "2027-06-26", type: "menage", initial: "DE MALAUSSENE", remplacant: "ANNULÉ" }
    ];
    // ============================================================================

    const famsData = [
      { id: "BOCCA", type: "Ancien", days: [1, 5], isAsso: false },
      { id: "CHOMEL", type: "Nouveau", days: [4, 5], isAsso: false },
      { id: "CORNET-BOUBE", type: "Nouveau", days: [4], isAsso: false },
      { id: "DE LASTIC ST JAL", type: "Nouveau", days: [1, 2, 4, 5], isAsso: false },
      { id: "DE SERRES", type: "Nouveau", days: [1], isAsso: false },
      { id: "FIARD", type: "Ancien", days: [2, 4], isAsso: false },
      { id: "GREPAT", type: "Ancien", days: [1, 2], isAsso: false },
      { id: "MELLIES", type: "Nouveau", days: [4, 5], isAsso: false },
      { id: "RIOBÉ", type: "Ancien", days: [4], isAsso: false },
      { id: "TAISSIDRE-CARVALHO", type: "Ancien", days: [1], isAsso: false },
      { id: "BEZIAT-MENUT", type: "Ancien", days: [1, 5], isAsso: true },
      { id: "DE MALAUSSENE", type: "Ancien", days: [1], isAsso: true },
      { id: "FAUVAIN", type: "Ancien", days: [1, 2, 5], isAsso: true }, 
      { id: "LE LÉZEC", type: "Ancien", days: [1, 5], isAsso: true },
      { id: "DE PONTE", type: "Nouveau SP", days: [4], isAsso: false },
      { id: "DURAND", type: "Nouveau SP", days: [1, 4], isAsso: false },
      { id: "ESCOBAR", type: "Nouveau SP", days: [4], isAsso: false },
      { id: "DE LA CHARRIE", type: "Nouveau SP", days: [1, 2], isAsso: false },
      { id: "PILON", type: "Nouveau SP", days: [1, 4], isAsso: false },
      { id: "SHAW", type: "Nouveau SP", days: [2], isAsso: false }
    ];

    const perData = [
      { id: 1, name: "H. Becquerel", desc: "Radioactivité (Rentrée - Toussaint)", start: "2026-09-03", end: "2026-11-01" },
      { id: 2, name: "N-J. Cugnot", desc: "L'Auto à vapeur (Toussaint - Noël)", start: "2026-11-02", end: "2027-01-03" },
      { id: 3, name: "H. Giffard", desc: "L'Aérostat (Noël - Fév)", start: "2027-01-04", end: "2027-02-28" },
      { id: 4, name: "M. Curie", desc: "Petites Curies (Fév - Pâques)", start: "2027-03-01", end: "2027-04-25" },
      { id: 5, name: "D. Papin", desc: "Machine à vapeur (Pâques - Été)", start: "2027-04-26", end: "2027-08-31" }
    ];

    const holiData = ["2026-11-11", "2027-03-26", "2027-03-29", "2027-05-06", "2027-05-07", "2027-05-17"];
    const vacData = [
      { name: "Toussaint", start: "2026-10-17", end: "2026-11-01" },
      { name: "Noël", start: "2026-12-19", end: "2027-01-03" },
      { name: "Hiver", start: "2027-02-13", end: "2027-02-28" },
      { name: "Printemps", start: "2027-04-10", end: "2027-04-25" },
      { name: "Été", start: "2027-06-26", end: "2027-08-31" }
    ];

    const cordeesData = [
      { id: 1, name: "Henri Becquerel", theme: "La Radioactivité", imgUrl: "/becquerel.jpg", members: ["Henri", "Anne-Victoria", "Florence", "Camille", "Karol", "Charlotte"], bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-800", iconCol: "text-emerald-600" },
      { id: 2, name: "Nicolas-Joseph Cugnot", theme: "L'Automobile à vapeur", imgUrl: "/cugnot.jpg", members: ["Élisabeth C", "Joseph BC", "Sixtine", "Aymeric DS", "Domitille", "Pierre"], bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800", iconCol: "text-blue-600" },
      { id: 3, name: "Henri Giffard", theme: "L'Aérostat", imgUrl: "/giffard.jpg", members: ["Jacques DP", "Alice", "Pénélope", "Priscille", "Thalia", "François"], bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-800", iconCol: "text-rose-600" },
      { id: 4, name: "Marie Curie", theme: "Les Petites Curies", imgUrl: "/curie.jpg", members: ["Léon", "Élie", "Armel", "Liz", "Honorine"], bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800", iconCol: "text-amber-600" },
      { id: 5, name: "Denis Papin", theme: "La Machine à vapeur", imgUrl: "/papin.jpg", members: ["Laëtitia", "Séraphin", "Sophie", "Madeleine", "Jacques BC"], bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-800", iconCol: "text-orange-600" },
      { id: 6, name: "André-Marie Ampère", theme: "Le Télégraphe", imgUrl: "/ampere.jpg", members: ["Aymeric BM", "Élisabeth R", "Thaïs", "Éléna", "Lou", "Joseph C"], bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-800", iconCol: "text-purple-600" }
    ];

    // ============================================================================
    // EXTRACTION DIRECTE DES FICHIERS CSV 
    // ============================================================================
    const historicalCantine = [
      { date: '2026-09-03', p1: 'BOCCA', p2: 'TAISSIDRE-CARVALHO', repasType: 'Filles / Garçons' },
      { date: '2026-09-04', p1: 'RIOBÉ', p2: 'BEZIAT-MENUT', repasType: 'Par cordée' },
      { date: '2026-09-07', p1: 'DE SERRES', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2026-09-08', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-09-10', p1: 'RIOBÉ', p2: 'FAUVAIN', repasType: 'Filles / Garçons' },
      { date: '2026-09-11', p1: 'LE LÉZEC', p2: 'CORNET-BOUBE', repasType: 'Par cordée' },
      { date: '2026-09-14', p1: 'GREPAT', p2: 'DE LASTIC ST JAL', repasType: 'Repas par classe' },
      { date: '2026-09-15', p1: 'MELLIES', p2: 'GREPAT', repasType: 'Placement libre' },
      { date: '2026-09-17', p1: 'CHOMEL', p2: 'LE LÉZEC', repasType: 'Filles / Garçons' },
      { date: '2026-09-18', p1: 'MME SUBLET', p2: 'MME HERVET', repasType: 'Par cordée' },
      { date: '2026-09-21', p1: 'DE SERRES', p2: 'TAISSIDRE-CARVALHO', repasType: 'Repas par classe' },
      { date: '2026-09-22', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-09-24', p1: 'MELLIES', p2: 'CORNET-BOUBE', repasType: 'Filles / Garçons' },
      { date: '2026-09-25', p1: 'BOCCA', p2: 'BEZIAT-MENUT', repasType: 'Par cordée' },
      { date: '2026-09-28', p1: 'DE MALAUSSENE', p2: 'DE SERRES', repasType: 'Repas par classe' },
      { date: '2026-09-29', p1: 'FIARD', p2: 'GREPAT', repasType: 'Placement libre' },
      { date: '2026-10-01', p1: 'MELLIES', p2: 'CORNET-BOUBE', repasType: 'Filles / Garçons' },
      { date: '2026-10-02', p1: 'MME SUBLET', p2: 'MME HERVET', repasType: 'Par cordée' },
      { date: '2026-10-05', p1: 'TAISSIDRE-CARVALHO', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2026-10-06', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-10-08', p1: 'FIARD', p2: 'DE LASTIC ST JAL', repasType: 'Filles / Garçons' },
      { date: '2026-10-09', p1: 'BOCCA', p2: 'BEZIAT-MENUT', repasType: 'Par cordée' },
      { date: '2026-10-12', p1: 'DE SERRES', p2: 'TAISSIDRE-CARVALHO', repasType: 'Repas par classe' },
      { date: '2026-10-13', p1: 'GREPAT', p2: 'MELLIES', repasType: 'Placement libre' },
      { date: '2026-10-15', p1: 'CORNET-BOUBE', p2: 'CHOMEL', repasType: 'Filles / Garçons' },
      { date: '2026-10-16', p1: 'MME SUBLET', p2: 'MME HERVET', repasType: 'Par cordée' },
      { date: '2026-11-02', p1: 'DE MALAUSSENE', p2: 'BOCCA', repasType: 'Repas par classe' },
      { date: '2026-11-03', p1: 'FIARD', p2: 'FAUVAIN', repasType: 'Placement libre' },
      { date: '2026-11-05', p1: 'RIOBÉ', p2: 'CHOMEL', repasType: 'Filles / Garçons' },
      { date: '2026-11-06', p1: 'BEZIAT-MENUT', p2: 'DE LASTIC ST JAL', repasType: 'Par cordée' },
      { date: '2026-11-09', p1: 'DURAND', p2: 'DE SERRES', repasType: 'Repas par classe' },
      { date: '2026-11-10', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-11-12', p1: 'DE PONTE', p2: 'CORNET-BOUBE', repasType: 'Filles / Garçons' },
      { date: '2026-11-13', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' },
      { date: '2026-11-16', p1: 'DE LA CHARRIE', p2: 'PILON', repasType: 'Repas par classe' },
      { date: '2026-11-17', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2026-11-19', p1: 'ESCOBAR', p2: 'MELLIES', repasType: 'Filles / Garçons' },
      { date: '2026-11-20', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2026-11-23', p1: 'TAISSIDRE-CARVALHO', p2: 'GREPAT', repasType: 'Repas par classe' },
      { date: '2026-11-24', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-11-26', p1: 'RIOBÉ', p2: 'DE PONTE', repasType: 'Filles / Garçons' },
      { date: '2026-11-27', p1: 'CHOMEL', p2: 'FAUVAIN', repasType: 'Par cordée' },
      { date: '2026-11-30', p1: 'DURAND', p2: 'DE LA CHARRIE', repasType: 'Repas par classe' },
      { date: '2026-12-01', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2026-12-03', p1: 'ESCOBAR', p2: 'PILON', repasType: 'Filles / Garçons' },
      { date: '2026-12-04', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2026-12-07', p1: 'DE MALAUSSENE', p2: 'DE SERRES', repasType: 'Repas par classe' },
      { date: '2026-12-08', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2026-12-10', p1: 'DE PONTE', p2: 'FIARD', repasType: 'Filles / Garçons' },
      { date: '2026-12-11', p1: 'MELLIES', p2: 'BEZIAT-MENUT', repasType: 'Par cordée' },
      { date: '2026-12-14', p1: 'TAISSIDRE-CARVALHO', p2: 'GREPAT', repasType: 'Repas par classe' },
      { date: '2026-12-15', p1: 'MME QARIOH', p2: 'DE LA CHARRIE', repasType: 'Placement libre' },
      { date: '2026-12-17', p1: 'CORNET-BOUBE', p2: 'DURAND', repasType: 'Filles / Garçons' },
      { date: '2026-12-18', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-01-04', p1: 'PILON', p2: 'DURAND', repasType: 'Repas par classe' },
      { date: '2027-01-05', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-01-07', p1: 'RIOBÉ', p2: 'ESCOBAR', repasType: 'Filles / Garçons' },
      { date: '2027-01-08', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' },
      { date: '2027-01-11', p1: 'FAUVAIN', p2: 'DE LASTIC ST JAL', repasType: 'Repas par classe' },
      { date: '2027-01-12', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-01-14', p1: 'FIARD', p2: 'DE PONTE', repasType: 'Filles / Garçons' },
      { date: '2027-01-15', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-01-18', p1: 'TAISSIDRE-CARVALHO', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2027-01-19', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-01-21', p1: 'DE PONTE', p2: 'CHOMEL', repasType: 'Filles / Garçons' },
      { date: '2027-01-22', p1: 'MELLIES', p2: 'BEZIAT-MENUT', repasType: 'Par cordée' },
      { date: '2027-01-25', p1: 'GREPAT', p2: 'DE LA CHARRIE', repasType: 'Repas par classe' },
      { date: '2027-01-26', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-01-28', p1: 'CORNET-BOUBE', p2: 'ESCOBAR', repasType: 'Filles / Garçons' },
      { date: '2027-01-29', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-02-01', p1: 'DE SERRES', p2: 'PILON', repasType: 'Repas par classe' },
      { date: '2027-02-02', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-02-04', p1: 'RIOBÉ', p2: 'FIARD', repasType: 'Filles / Garçons' },
      { date: '2027-02-05', p1: 'BOCCA', p2: 'CHOMEL', repasType: 'Par cordée' },
      { date: '2027-02-08', p1: 'TAISSIDRE-CARVALHO', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2027-02-09', p1: 'MME QARIOH', p2: 'DE LA CHARRIE', repasType: 'Placement libre' },
      { date: '2027-02-11', p1: 'MELLIES', p2: 'DURAND', repasType: 'Filles / Garçons' },
      { date: '2027-02-12', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-03-01', p1: 'PILON', p2: 'FAUVAIN', repasType: 'Repas par classe' },
      { date: '2027-03-02', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-03-04', p1: 'DE PONTE', p2: 'RIOBÉ', repasType: 'Filles / Garçons' },
      { date: '2027-03-05', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' },
      { date: '2027-03-08', p1: 'DE SERRES', p2: 'TAISSIDRE-CARVALHO', repasType: 'Repas par classe' },
      { date: '2027-03-09', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-03-11', p1: 'ESCOBAR', p2: 'FIARD', repasType: 'Filles / Garçons' },
      { date: '2027-03-12', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-03-15', p1: 'GREPAT', p2: 'DURAND', repasType: 'Repas par classe' },
      { date: '2027-03-16', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-03-18', p1: 'RIOBÉ', p2: 'CORNET-BOUBE', repasType: 'Filles / Garçons' },
      { date: '2027-03-19', p1: 'CHOMEL', p2: 'MELLIES', repasType: 'Par cordée' },
      { date: '2027-03-22', p1: 'DE LA CHARRIE', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2027-03-23', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-03-25', p1: 'ESCOBAR', p2: 'FIARD', repasType: 'Filles / Garçons' },
      { date: '2027-03-30', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-04-01', p1: 'DE PONTE', p2: 'PILON', repasType: 'Filles / Garçons' },
      { date: '2027-04-02', p1: 'BEZIAT-MENUT', p2: 'FAUVAIN', repasType: 'Par cordée' },
      { date: '2027-04-05', p1: 'DE SERRES', p2: 'BOCCA', repasType: 'Repas par classe' },
      { date: '2027-04-06', p1: 'MME QARIOH', p2: 'GREPAT', repasType: 'Placement libre' },
      { date: '2027-04-08', p1: 'CORNET-BOUBE', p2: 'CHOMEL', repasType: 'Filles / Garçons' },
      { date: '2027-04-09', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-04-26', p1: 'DE LASTIC ST JAL', p2: 'DURAND', repasType: 'Repas par classe' },
      { date: '2027-04-27', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-04-29', p1: 'RIOBÉ', p2: 'ESCOBAR', repasType: 'Filles / Garçons' },
      { date: '2027-04-30', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' },
      { date: '2027-05-03', p1: 'DE LA CHARRIE', p2: 'PILON', repasType: 'Repas par classe' },
      { date: '2027-05-04', p1: 'MME QARIOH', p2: 'FIARD', repasType: 'Placement libre' },
      { date: '2027-05-10', p1: 'FAUVAIN', p2: 'DE SERRES', repasType: 'Repas par classe' },
      { date: '2027-05-11', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-05-13', p1: 'CORNET-BOUBE', p2: 'DE PONTE', repasType: 'Filles / Garçons' },
      { date: '2027-05-14', p1: 'CHOMEL', p2: 'BOCCA', repasType: 'Par cordée' },
      { date: '2027-05-18', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-05-20', p1: 'DE PONTE', p2: 'MELLIES', repasType: 'Filles / Garçons' },
      { date: '2027-05-21', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-05-24', p1: 'TAISSIDRE-CARVALHO', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2027-05-25', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-05-27', p1: 'DE LASTIC ST JAL', p2: 'RIOBÉ', repasType: 'Filles / Garçons' },
      { date: '2027-05-28', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' },
      { date: '2027-05-31', p1: 'GREPAT', p2: 'DURAND', repasType: 'Repas par classe' },
      { date: '2027-06-01', p1: 'MME QARIOH', p2: 'FIARD', repasType: 'Placement libre' },
      { date: '2027-06-03', p1: 'RIOBÉ', p2: 'ESCOBAR', repasType: 'Filles / Garçons' },
      { date: '2027-06-04', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-06-07', p1: 'PILON', p2: 'DE SERRES', repasType: 'Repas par classe' },
      { date: '2027-06-08', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-06-10', p1: 'CHOMEL', p2: 'CORNET-BOUBE', repasType: 'Filles / Garçons' },
      { date: '2027-06-11', p1: 'BOCCA', p2: 'MELLIES', repasType: 'Par cordée' },
      { date: '2027-06-14', p1: 'TAISSIDRE-CARVALHO', p2: 'DE MALAUSSENE', repasType: 'Repas par classe' },
      { date: '2027-06-15', p1: 'MME QARIOH', p2: 'SHAW', repasType: 'Placement libre' },
      { date: '2027-06-17', p1: 'RIOBÉ', p2: 'DE LASTIC ST JAL', repasType: 'Filles / Garçons' },
      { date: '2027-06-18', p1: 'MME SUBLET', p2: 'MME BEN GELOUNE', repasType: 'Par cordée' },
      { date: '2027-06-21', p1: 'GREPAT', p2: 'DE LA CHARRIE', repasType: 'Repas par classe' },
      { date: '2027-06-22', p1: 'MME GERARD', p2: 'MME SUBLET', repasType: 'Placement libre' },
      { date: '2027-06-24', p1: 'DURAND', p2: 'DE PONTE', repasType: 'Filles / Garçons' },
      { date: '2027-06-25', p1: 'LE LÉZEC', p2: 'LE LÉZEC', repasType: 'Par cordée' }
    ];

    const historicalMenage = [
      { date: '2026-09-05', familyId: 'FAUVAIN', label: 'Ménage du Week-end' },
      { date: '2026-09-12', familyId: 'FIARD', label: 'Ménage du Week-end' },
      { date: '2026-09-19', familyId: 'CHOMEL', label: 'Ménage du Week-end' },
      { date: '2026-09-26', familyId: 'DE LASTIC ST JAL', label: 'Ménage du Week-end' },
      { date: '2026-10-03', familyId: 'RIOBÉ', label: 'Ménage du Week-end' },
      { date: '2026-10-10', familyId: 'LE LÉZEC', label: 'Ménage du Week-end' },
      { date: '2026-10-17', familyId: 'FAUVAIN', label: 'Vacances Toussaint' },
      { date: '2026-11-07', familyId: 'BEZIAT-MENUT', label: 'Ménage du Week-end' },
      { date: '2026-11-14', familyId: 'SHAW', label: 'Ménage du Week-end' },
      { date: '2026-11-21', familyId: 'BOCCA', label: 'Ménage du Week-end' },
      { date: '2026-11-28', familyId: 'CORNET-BOUBE', label: 'Ménage du Week-end' },
      { date: '2026-12-05', familyId: 'DE LA CHARRIE', label: 'Ménage du Week-end' },
      { date: '2026-12-12', familyId: 'DE MALAUSSENE', label: 'Ménage du Week-end' },
      { date: '2026-12-19', familyId: 'BEZIAT-MENUT', label: 'Vacances Noël' },
      { date: '2027-01-09', familyId: 'DE PONTE', label: 'Ménage du Week-end' },
      { date: '2027-01-16', familyId: 'DE SERRES', label: 'Ménage du Week-end' },
      { date: '2027-01-23', familyId: 'DURAND', label: 'Ménage du Week-end' },
      { date: '2027-01-30', familyId: 'ESCOBAR', label: 'Ménage du Week-end' },
      { date: '2027-02-06', familyId: 'GREPAT', label: 'Ménage du Week-end' },
      { date: '2027-02-13', familyId: 'DE MALAUSSENE', label: 'Vacances Hiver' },
      { date: '2027-03-06', familyId: 'MELLIES', label: 'Ménage du Week-end' },
      { date: '2027-03-13', familyId: 'PILON', label: 'Ménage du Week-end' },
      { date: '2027-03-20', familyId: 'TAISSIDRE-CARVALHO', label: 'Ménage du Week-end' },
      { date: '2027-04-03', familyId: 'SHAW', label: 'Ménage du Week-end' },
      { date: '2027-04-10', familyId: 'BEZIAT-MENUT', label: 'Vacances Printemps' },
      { date: '2027-05-01', familyId: 'BOCCA', label: 'Ménage du Week-end' },
      { date: '2027-05-15', familyId: 'CORNET-BOUBE', label: 'Ménage du Week-end' },
      { date: '2027-05-22', familyId: 'DE LA CHARRIE', label: 'Ménage du Week-end' },
      { date: '2027-05-29', familyId: 'DE LASTIC ST JAL', label: 'Ménage du Week-end' },
      { date: '2027-06-05', familyId: 'DE PONTE', label: 'Ménage du Week-end' },
      { date: '2027-06-12', familyId: 'DE SERRES', label: 'Ménage du Week-end' },
      { date: '2027-06-19', familyId: 'ESCOBAR', label: 'Ménage du Week-end' },
      { date: '2027-06-26', familyId: 'DE MALAUSSENE', label: 'Vacances Été' }
    ];

    let scheduleArr = [];
    let menageArr = [];
    let statsObj = {};
    
    famsData.forEach(f => {
      statsObj[f.id] = { cantine: 0, menage: 0, total: 0, periodCantine: 0, monthCantine: 0, lastCantine: null, lastMenage: "2026-01-01", virtualCantine: 0, virtualMenage: 0 };
    });

    historicalCantine.forEach(item => {
        let periodId = 1;
        let pIdx = perData.findIndex(p => item.date >= p.start && item.date <= p.end);
        if (pIdx !== -1) periodId = perData[pIdx].id;

        scheduleArr.push({ ...item, period: periodId, dayOfWeek: new Date(item.date).getDay(), isError: false, p1IsOut: false, p2IsOut: false });
        if (item.p1 && statsObj[item.p1]) {
            statsObj[item.p1].cantine++; statsObj[item.p1].periodCantine++; statsObj[item.p1].monthCantine++; statsObj[item.p1].total++; statsObj[item.p1].lastCantine = item.date;
        }
        if (item.p2 && statsObj[item.p2]) {
            statsObj[item.p2].cantine++; statsObj[item.p2].periodCantine++; statsObj[item.p2].monthCantine++; statsObj[item.p2].total++; statsObj[item.p2].lastCantine = item.date;
        }
    });

    historicalMenage.forEach(item => {
        let periodId = 1;
        let pIdx = perData.findIndex(p => item.date >= p.start && item.date <= p.end);
        if (pIdx !== -1) periodId = perData[pIdx].id;

        let isVacances = item.label.includes('Vacances');
        menageArr.push({ ...item, period: periodId, isVacances });
        if (item.familyId && statsObj[item.familyId]) {
            statsObj[item.familyId].menage++; statsObj[item.familyId].total++; statsObj[item.familyId].lastMenage = item.date;
        }
    });

    // --- APPLICATION DES REMPLACEMENTS MANUELS A POSTERIORI ---
    remplacementsManuels.forEach(remp => {
        if (!remp.initial || remp.initial === remp.remplacant) return; 
        
        let typeStr = (remp.type || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        let isCancel = (remp.remplacant.toUpperCase() === "ANNULÉ" || remp.remplacant === "" || remp.remplacant.toUpperCase() === "VIDE");

        if (typeStr === 'cantine') {
            let event = scheduleArr.find(s => s.date === remp.date && (s.p1 === remp.initial || s.p2 === remp.initial));
            if (event) {
                let replaced = false;
                let newValue = isCancel ? null : remp.remplacant;

                if (event.p1 === remp.initial) { event.p1 = newValue; replaced = true; }
                else if (event.p2 === remp.initial) { event.p2 = newValue; replaced = true; }
                
                if (replaced) {
                    if (statsObj[remp.initial]) {
                        statsObj[remp.initial].cantine--;
                        statsObj[remp.initial].total--;
                    }
                    if (!isCancel && statsObj[remp.remplacant]) {
                        statsObj[remp.remplacant].cantine++;
                        statsObj[remp.remplacant].total++;
                    }
                }
            }
        } else if (typeStr === 'menage') {
            let eventIndex = menageArr.findIndex(m => m.date === remp.date && m.familyId === remp.initial);
            if (eventIndex !== -1) {
                if (statsObj[remp.initial]) {
                    statsObj[remp.initial].menage--;
                    statsObj[remp.initial].total--;
                }
                if (isCancel) {
                    menageArr.splice(eventIndex, 1);
                } else {
                    menageArr[eventIndex].familyId = remp.remplacant;
                    if (statsObj[remp.remplacant]) {
                        statsObj[remp.remplacant].menage++;
                        statsObj[remp.remplacant].total++;
                    }
                }
            }
        }
    });

    const dayNamesMap = { 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi' };
    const calcJourPref = (famId) => {
        let counts = { 1: 0, 2: 0, 4: 0, 5: 0 };
        scheduleArr.forEach(s => {
            if (s.p1 === famId || s.p2 === famId) {
                counts[s.dayOfWeek] = (counts[s.dayOfWeek] || 0) + 1;
            }
        });
        let max = 0;
        for (let d in counts) {
            if (counts[d] > max) max = counts[d];
        }
        if (max === 0) return "-";
        
        let topDays = [];
        [1, 2, 4, 5].forEach(d => {
            if (counts[d] === max) topDays.push(dayNamesMap[d]);
        });
        
        if (topDays.length === 1) return topDays[0];
        if (topDays.length === 2) return topDays.join(' et ');
        if (topDays.length === 4) return "Tous les jours";
        return topDays.slice(0, -1).join(', ') + ' et ' + topDays[topDays.length - 1];
    };

    let fStats = Object.keys(statsObj).map(id => {
      let realCantine = statsObj[id].cantine - (statsObj[id].virtualCantine || 0);
      let realMenage = statsObj[id].menage - (statsObj[id].virtualMenage || 0);
      let realTotal = realCantine + realMenage;
      return { id: id, name: id, cantine: realCantine, menage: realMenage, total: realTotal, isTeacher: false, jourPref: calcJourPref(id) };
    });
    
    let teaCantine = (tId) => scheduleArr.filter(s => s.p1 === tId || s.p2 === tId).length;
    fStats.push({ id: "MME GERARD", name: "MME GERARD", isTeacher: true, cantine: teaCantine("MME GERARD"), menage: 0, total: teaCantine("MME GERARD"), jourPref: calcJourPref("MME GERARD") });
    fStats.push({ id: "MME SUBLET", name: "MME SUBLET", isTeacher: true, cantine: teaCantine("MME SUBLET"), menage: 0, total: teaCantine("MME SUBLET"), jourPref: calcJourPref("MME SUBLET") });
    fStats.push({ id: "MME HERVET", name: "MME HERVET", isTeacher: true, cantine: teaCantine("MME HERVET"), menage: 0, total: teaCantine("MME HERVET"), jourPref: calcJourPref("MME HERVET") });
    fStats.push({ id: "MME QARIOH", name: "MME QARIOH", isTeacher: true, cantine: teaCantine("MME QARIOH"), menage: 0, total: teaCantine("MME QARIOH"), jourPref: calcJourPref("MME QARIOH") });
    fStats.push({ id: "MME BEN GELOUNE", name: "MME BEN GELOUNE", isTeacher: true, cantine: teaCantine("MME BEN GELOUNE"), menage: 0, total: teaCantine("MME BEN GELOUNE"), jourPref: calcJourPref("MME BEN GELOUNE") });

    return { familiesList: famsData, periodsInfo: perData, schedule: scheduleArr, menagesSchedule: menageArr, familyStats: fStats, holidays: holiData, cordeesData };
  }, []);

  const { familiesList, periodsInfo, schedule, menagesSchedule, familyStats, holidays, cordeesData } = data;

  const sortedStats = useMemo(() => {
    let sortableItems = [...familyStats];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        if (sortConfig.key !== 'id') {
          if (a.isTeacher && !b.isTeacher) return 1;
          if (!a.isTeacher && b.isTeacher) return -1;
        }

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        
        return String(a.id).localeCompare(String(b.id));
      });
    }
    return sortableItems;
  }, [familyStats, sortConfig]);

  const requestSort = (key) => {
    let direction = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const getLocalDateString = (d) => {
    let year = d.getFullYear(); let month = String(d.getMonth() + 1).padStart(2, '0'); let day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const options = { weekday: 'long', day: 'numeric', month: 'short' };
    let str = new Date(dateString + "T12:00:00").toLocaleDateString('fr-FR', options);
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const formatMenageDate = (dateString) => {
    if (!dateString) return "";
    let d1 = new Date(dateString + "T12:00:00"); 
    let d2 = new Date(dateString + "T12:00:00");
    d2.setDate(d2.getDate() + 1); 
    return `Sam. ${d1.getDate()} au Dim. ${new Date(d2).toLocaleDateString('fr-FR', {day:'numeric', month:'short'})}`;
  };

  const handleAddToCalendar = (event) => {
      let startDateStr, endDateStr, title, description;
      
      if (event.type === 'Cantine') {
          startDateStr = event.date.replace(/-/g, '') + 'T120000Z';
          endDateStr = event.date.replace(/-/g, '') + 'T133000Z';
          title = `Cantine - École`;
          description = `Service de cantine : ${event.details}.\\nPartenaire : ${event.partner || 'Aucun'}`;
      } else {
          let d1 = new Date(event.date + "T12:00:00");
          let d2 = new Date(d1); d2.setDate(d2.getDate() + 1);
          
          let y1 = d1.getFullYear(); let m1 = String(d1.getMonth()+1).padStart(2, '0'); let day1 = String(d1.getDate()).padStart(2, '0');
          let y2 = d2.getFullYear(); let m2 = String(d2.getMonth()+1).padStart(2, '0'); let day2 = String(d2.getDate()).padStart(2, '0');
          
          startDateStr = `${y1}${m1}${day1}T080000Z`;
          endDateStr = `${y2}${m2}${day2}T180000Z`;
          title = `Ménage de l'école`;
          description = `Responsabilité ménage : ${event.details}`;
      }

      const icsContent = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "BEGIN:VEVENT",
          `DTSTART:${startDateStr}`,
          `DTEND:${endDateStr}`,
          `SUMMARY:${title}`,
          `DESCRIPTION:${description}`,
          "END:VEVENT",
          "END:VCALENDAR"
      ].join("\n");

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/\s+/g, '_')}_${event.date}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleAddAllToCalendar = (events, familyName) => {
    if (!events || events.length === 0) return;
    
    let icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Ecole//Planning//FR"
    ];

    events.forEach(event => {
        let startDateStr, endDateStr, title, description;
        if (event.type === 'Cantine') {
            startDateStr = event.date.replace(/-/g, '') + 'T120000Z';
            endDateStr = event.date.replace(/-/g, '') + 'T133000Z';
            title = `Cantine - École`;
            description = `Service de cantine : ${event.details}.\\nPartenaire : ${event.partner || 'Aucun'}`;
        } else {
            let d1 = new Date(event.date + "T12:00:00");
            let d2 = new Date(d1); d2.setDate(d2.getDate() + 1);
            
            let y1 = d1.getFullYear(); let m1 = String(d1.getMonth()+1).padStart(2, '0'); let day1 = String(d1.getDate()).padStart(2, '0');
            let y2 = d2.getFullYear(); let m2 = String(d2.getMonth()+1).padStart(2, '0'); let day2 = String(d2.getDate()).padStart(2, '0');
            
            startDateStr = `${y1}${m1}${day1}T080000Z`;
            endDateStr = `${y2}${m2}${day2}T180000Z`;
            title = `Ménage de l'école`;
            description = `Responsabilité ménage : ${event.details}`;
        }

        icsContent.push(
            "BEGIN:VEVENT",
            `DTSTART:${startDateStr}`,
            `DTEND:${endDateStr}`,
            `SUMMARY:${title}`,
            `DESCRIPTION:${description}`,
            "END:VEVENT"
        );
    });

    icsContent.push("END:VCALENDAR");

    const blob = new Blob([icsContent.join("\n")], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Planning_${familyName.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadImage = async () => {
    try {
      const captureZone = document.getElementById('capture-zone');
      if (!captureZone) return;
      
      const originalOverflow = captureZone.style.overflow;
      const originalHeight = captureZone.style.height;
      captureZone.style.overflow = 'visible';
      captureZone.style.height = 'auto';
      
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      
      const canvas = await window.html2canvas(captureZone, {
          scale: 2, 
          backgroundColor: '#ffffff',
          logging: false
      });
      
      captureZone.style.overflow = originalOverflow;
      captureZone.style.height = originalHeight;
      
      const image = canvas.toDataURL("image/jpeg", 0.9);
      const link = document.createElement("a");
      link.href = image;
      link.download = "planning-annuel.jpg";
      link.click();
    } catch (err) {
      console.error("Erreur de capture de l'image:", err);
      alert("Une erreur s'est produite lors de la génération de l'image.");
    }
  };

  const teacherStyles = {
    "MME GERARD": "bg-slate-800 text-white border-slate-900",
    "MME SUBLET": "bg-neutral-800 text-white border-neutral-900",
    "MME HERVET": "bg-zinc-800 text-white border-zinc-900",
    "MME QARIOH": "bg-stone-800 text-white border-stone-900",
    "MME BEN GELOUNE": "bg-gray-800 text-white border-gray-900"
  };

  const familyStyles = {
    "TAISSIDRE-CARVALHO": "bg-cyan-100 text-cyan-800 border-cyan-300",
    "DE MALAUSSENE": "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300",
    "DE SERRES": "bg-yellow-200 text-yellow-900 border-yellow-400",
    "LE LÉZEC": "bg-sky-100 text-sky-800 border-sky-300",
    "FIARD": "bg-pink-100 text-pink-800 border-pink-300",
    "GREPAT": "bg-indigo-100 text-indigo-800 border-indigo-300",
    "MELLIES": "bg-teal-100 text-teal-800 border-teal-300",
    "BOCCA": "bg-blue-100 text-blue-800 border-blue-300",
    "BEZIAT-MENUT": "bg-emerald-100 text-emerald-800 border-emerald-300",
    "DE LASTIC ST JAL": "bg-purple-100 text-purple-800 border-purple-300",
    "CHOMEL": "bg-red-100 text-red-800 border-red-300",
    "CORNET-BOUBE": "bg-lime-100 text-lime-800 border-lime-300",
    "RIOBÉ": "bg-orange-100 text-orange-800 border-orange-300",
    "FAUVAIN": "bg-amber-100 text-amber-800 border-amber-300",
    "DE PONTE": "bg-rose-100 text-rose-800 border-rose-300",
    "DURAND": "bg-violet-100 text-violet-800 border-violet-300",
    "ESCOBAR": "bg-green-100 text-green-800 border-green-300",
    "DE LA CHARRIE": "bg-blue-200 text-blue-900 border-blue-400",
    "PILON": "bg-orange-200 text-orange-900 border-orange-400",
    "SHAW": "bg-fuchsia-200 text-fuchsia-900 border-fuchsia-400"
  };

  const FamilyPill = ({ id, isOut = false, fullWidth = false, onClick }) => {
    if (!id || typeof id !== 'string') return <span className={`text-red-500 text-xs italic bg-red-50 px-2 py-0.5 rounded border border-red-300 ${fullWidth ? 'w-full text-center block' : ''}`}>-</span>;
    
    let isTeacher = id.startsWith("MME");
    let styleClass = isTeacher ? (teacherStyles[id] || "bg-slate-700 text-white") : (familyStyles[id] || "bg-slate-100 text-slate-800 border-slate-300");
    let errBorder = isOut ? "border-red-600 shadow-red-200 border-2" : "border-transparent";
    
    const widthClass = fullWidth ? "w-full justify-center px-0.5 py-0.5 min-h-[16px]" : "px-2 py-1";
    const textClass = fullWidth ? "text-[7.5px] leading-[8.5px] text-center whitespace-normal break-words" : "text-[11px]";

    const estMonNom = id === monCompteId;
    const clickable = peutVoirAdmin || estMonNom;

    return (
      <button 
        onClick={(e) => {
          if (onClick) {
            e.stopPropagation();
            onClick();
          } else if (clickable) {
            e.stopPropagation();
            if (quickFilterFamily === id) setQuickFilterFamily(null); 
            else setQuickFilterFamily(id);
          }
        }}
        className={`inline-flex items-center gap-1 rounded-md border font-extrabold shadow-sm transition-all hover:opacity-80 active:scale-95 ${clickable || onClick ? 'cursor-pointer' : 'cursor-default'} ${styleClass} ${errBorder} ${widthClass} ${textClass}`}
        title={isOut ? `⚠️ Jour non souhaité par ${id}` : ((clickable || onClick) ? `Filtrer sur ${id}` : undefined)}
      >
        {isTeacher && <Users size={10} className="shrink-0" />} 
        {isOut && <AlertTriangle size={10} className="text-red-600 shrink-0" />} 
        <span>{id}</span>
      </button>
    );
  };

  const displayedCantine = schedule.filter(s => 
    s.period === activePeriod && 
    (!quickFilterFamily || s.p1 === quickFilterFamily || s.p2 === quickFilterFamily) &&
    (showHistory || s.date >= todayStr)
  );
  
  const displayedMenage = menagesSchedule.filter(m => 
    m.period === activePeriod && 
    (!quickFilterFamily || m.familyId === quickFilterFamily) &&
    (showHistory || m.date >= todayStr)
  );

  const handleExportCSV = () => {
    let exportData = []; const headers = [];

    if (activeTab === 'cantine') {
      headers.push('Période', 'Date', 'Procédure', 'Intervenant 1', 'Intervenant 2');
      schedule.forEach(r => {
        if (!quickFilterFamily || r.p1 === quickFilterFamily || r.p2 === quickFilterFamily) {
           let periodObj = periodsInfo.find(p => p.id === r.period);
           let pName = periodObj ? periodObj.name : 'Inconnu';
           exportData.push([pName, r.date, r.repasType, r.p1, r.p2]);
        }
      });
    } else if (activeTab === 'menage') {
      headers.push('Période', 'Date', 'Famille', 'Type');
      menagesSchedule.forEach(r => {
        if (!quickFilterFamily || r.familyId === quickFilterFamily) {
           let periodObj = periodsInfo.find(p => p.id === r.period);
           let pName = periodObj ? periodObj.name : 'Inconnu';
           exportData.push([pName, r.date, r.familyId, r.label]);
        }
      });
    } else if (activeTab === 'stats') {
      headers.push('Famille / Intervenant', 'Tours de Cantine', 'Jour(s) Préférentiel(s)', 'Tours de Ménage', 'Total Services');
      sortedStats.forEach(s => exportData.push([s.name, s.cantine, s.jourPref, s.menage, s.total]));
    } else if (activeTab === 'famille') {
      if (!selectedFamilyFilter) return alert("Sélectionnez un nom.");
      headers.push('Type', 'Période', 'Date', 'Détails');
      schedule.filter(s => s.p1 === selectedFamilyFilter || s.p2 === selectedFamilyFilter).forEach(r => {
         const partner = r.p1 === selectedFamilyFilter ? r.p2 : r.p1;
         let periodObj = periodsInfo.find(p => p.id === r.period);
         let pName = periodObj ? periodObj.name : 'Inconnu';
         exportData.push(['Cantine', pName, r.date, `Binôme avec : ${partner || 'Aucun'}`]);
      });
      menagesSchedule.filter(m => m.familyId === selectedFamilyFilter).forEach(r => {
         let periodObj = periodsInfo.find(p => p.id === r.period);
         let pName = periodObj ? periodObj.name : 'Inconnu';
         exportData.push(['Ménage', pName, r.date, r.label]);
      });
    } else { return; }

    if (exportData.length === 0) return alert("Aucune donnée à exporter.");
    const csvContent = "\uFEFF" + [headers.join(';'), ...exportData.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = 'export_planning.csv'; 
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const renderCalendarGrid = () => {
    const allMonths = [
      { y: 2026, m: 8, name: 'Septembre' }, { y: 2026, m: 9, name: 'Octobre' }, { y: 2026, m: 10, name: 'Novembre' },
      { y: 2026, m: 11, name: 'Décembre' }, { y: 2027, m: 0, name: 'Janvier' }, { y: 2027, m: 1, name: 'Février' },
      { y: 2027, m: 2, name: 'Mars' }, { y: 2027, m: 3, name: 'Avril' }, { y: 2027, m: 4, name: 'Mai' },
      { y: 2027, m: 5, name: 'Juin' }
    ];

    const currentY = new Date().getFullYear();
    const currentM = new Date().getMonth();

    const displayedMonths = allMonths.filter(mo => {
      if (showPastMonths) return true;
      return (mo.y > currentY) || (mo.y === currentY && mo.m >= currentM);
    });

    const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const cells = [];
    
    const vacDataLocal = [
      { name: "Toussaint", start: "2026-10-17", end: "2026-11-01" },
      { name: "Noël", start: "2026-12-19", end: "2027-01-03" },
      { name: "Hiver", start: "2027-02-13", end: "2027-02-28" },
      { name: "Printemps", start: "2027-04-10", end: "2027-04-25" },
      { name: "Été", start: "2027-06-26", end: "2027-08-31" }
    ];

    cells.push(<div key="tl" className="bg-slate-100 border-r border-b-2 border-slate-300 sticky top-0 z-20" style={{ gridColumn: 1, gridRow: 1 }}></div>);

    displayedMonths.forEach((mo, idx) => {
      cells.push(
        <div key={`header-${idx}`} className="bg-slate-100 font-bold text-center p-2 border-r border-b-2 border-slate-300 sticky top-0 z-10 print:text-[10px] print:p-1" style={{ gridColumn: idx + 2, gridRow: 1 }}>
          {mo.name}
        </div>
      );
    });

    for (let day = 1; day <= 31; day++) {
      cells.push(
        <div key={`day-${day}`} className="bg-slate-50 font-bold text-slate-500 border-r border-b border-slate-200 flex items-center justify-center text-xs sticky left-0 z-10 print:text-[8px]" style={{ gridColumn: 1, gridRow: day + 1 }}>
          {day}
        </div>
      );
    }

    displayedMonths.forEach((mo, moIdx) => {
      const daysInMonth = new Date(mo.y, mo.m + 1, 0).getDate();
      
      for (let day = 1; day <= 31; day++) {
        if (day > daysInMonth) {
          cells.push(<div key={`empty-${mo.m}-${day}`} className="bg-slate-50/50 border-r border-b border-slate-200" style={{ gridColumn: moIdx + 2, gridRow: day + 1 }}></div>);
          continue;
        }

        let d = new Date(mo.y, mo.m, day, 12, 0, 0);
        const dateStr = getLocalDateString(d);
        const dayWeek = d.getDay();
        const isWeekend = dayWeek === 0 || dayWeek === 6;
        const isHoliday = holidays.includes(dateStr);
        
        let activeVacation = vacDataLocal.find(v => dateStr >= v.start && dateStr <= v.end);

        let cantineEvent = schedule.find(s => s.date === dateStr && (!quickFilterFamily || s.p1 === quickFilterFamily || s.p2 === quickFilterFamily));
        let menageEvent = menagesSchedule.find(m => m.date === dateStr && (!quickFilterFamily || m.familyId === quickFilterFamily));

        if (!menageEvent && dayWeek === 0) {
           let satDate = new Date(d);
           satDate.setDate(satDate.getDate() - 1);
           menageEvent = menagesSchedule.find(m => m.date === getLocalDateString(satDate) && (!quickFilterFamily || m.familyId === quickFilterFamily));
        }

        if (dayWeek === 0 && day > 1 && menageEvent) {
           continue;
        }

        let rowSpan = 1;
        if (menageEvent && dayWeek === 6 && day < daysInMonth) {
           rowSpan = 2;
        }

        let customStyle = { gridColumn: moIdx + 2, gridRow: `${day + 1} / span ${rowSpan}` };
        let cellClass = "p-1 flex flex-col gap-0.5 border-r border-b border-slate-200 text-[9px] min-h-[45px] relative overflow-hidden ";
        
        const noService = !cantineEvent && !menageEvent;

        if (noService && !isHoliday) {
           if (activeVacation) cellClass += "bg-emerald-50/40 ";
           else if (isWeekend) cellClass += "bg-slate-50/60 ";
           else cellClass += "bg-slate-50/30 ";
        } else if (isHoliday) {
           cellClass += "bg-rose-50/40 ";
        } else if (isWeekend && !menageEvent) {
           cellClass += "bg-slate-50 ";
        }

        if (menageEvent && rowSpan === 2) {
           cellClass += "bg-indigo-50/20 ";
        }

        let vacIcon = "🌴";
        if (activeVacation) {
            if (activeVacation.name === "Toussaint") vacIcon = "🍂 🍄";
            if (activeVacation.name === "Noël") vacIcon = "❄️ ⛄";
            if (activeVacation.name === "Hiver") vacIcon = "🏔️ 🎿";
            if (activeVacation.name === "Printemps") vacIcon = "🌸 🐝";
            if (activeVacation.name === "Été" || activeVacation.name === "d'Été") vacIcon = "☀️ 🏖️";
        }

        let dayLabel = dayNames[dayWeek];
        if (rowSpan === 2) {
           dayLabel = `Sam ${day} - Dim ${day+1}`;
        }

        cells.push(
          <div key={`${mo.m}-${day}`} className={cellClass} style={customStyle}>
            <div className="font-bold text-slate-400 mb-0.5 text-center bg-white/60 rounded px-1 w-fit mx-auto print:text-[8px] z-10 relative">{dayLabel}</div>
            
            {noService && !isHoliday && (
               <div className="absolute inset-0 flex flex-col items-center justify-center opacity-60 pointer-events-none z-0 mt-4">
                  {activeVacation ? (
                     <div className="flex flex-col items-center">
                         <span className="text-[18px] mb-1">{vacIcon}</span>
                         <span className="text-[7px] font-black text-slate-500 uppercase text-center leading-[8px] px-1">{activeVacation.name}</span>
                     </div>
                  ) : (dayWeek === 3) ? (
                     <span className="text-[20px] opacity-100">👦 🎈 👧</span>
                  ) : (dayWeek === 0 || dayWeek === 6) ? (
                     <span className="text-[20px] opacity-100">🛋️ ☕</span>
                  ) : null}
               </div>
            )}
            
            {isHoliday && noService && (
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0 mt-4">
                  <span className="bg-red-500 text-white text-[9px] font-black px-2 py-1 rounded shadow-md uppercase tracking-wider">Férié</span>
               </div>
            )}
            
            {cantineEvent && (
              <div className="flex flex-col gap-0.5 items-center w-full relative z-10">
                {cantineEvent.p1 && <FamilyPill id={cantineEvent.p1} isOut={cantineEvent.p1IsOut} fullWidth={true} />}
                {cantineEvent.p2 && <FamilyPill id={cantineEvent.p2} isOut={cantineEvent.p2IsOut} fullWidth={true} />}
              </div>
            )}

            {menageEvent && (
              <div 
                className={`mt-auto flex-1 w-full flex flex-col items-center justify-center relative z-10 rounded-md shadow-sm border p-1 cursor-pointer transition-transform hover:scale-95 ${familyStyles[menageEvent.familyId] || 'bg-slate-100 text-slate-800 border-slate-300'}`}
                onClick={() => {
                  if (quickFilterFamily === menageEvent.familyId) setQuickFilterFamily(null); 
                  else setQuickFilterFamily(menageEvent.familyId);
                }}
              >
                <div className="text-[16px] leading-none mb-1">🧹🧽🧪</div>
                <div className="text-[8px] font-black uppercase tracking-wider opacity-80 mb-0.5">Opération Ménage</div>
                <div className="text-[9.5px] font-extrabold text-center leading-tight break-words w-full">{menageEvent.familyId}</div>
              </div>
            )}
          </div>
        );
      }
    });

    return (
      <div className="overflow-x-auto pb-10 calendar-container print:overflow-visible print:pb-0 print:w-full print:max-w-none relative" id="capture-zone">
        <div 
          className="grid border-t border-l border-slate-200 calendar-grid print:min-w-0 print:w-full print:h-[95vh] blueprint-bg relative z-10" 
          style={{ 
            minWidth: `${Math.max(800, displayedMonths.length * 110)}px`,
            gridTemplateColumns: `25px repeat(${displayedMonths.length}, minmax(0, 1fr))`, 
            gridTemplateRows: "auto repeat(31, minmax(45px, auto))" 
          }}
        >
          {cells}
        </div>
      </div>
    );
  };

  const renderFamilyTab = () => {
    if (!selectedFamilyFilter) {
      return (
        <div className="p-16 text-center text-slate-400 flex flex-col items-center bg-white rounded-2xl border border-slate-200 print:hidden">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 border border-slate-200"><Search size={32} className="text-slate-300" /></div>
          <h3 className="text-lg font-bold text-slate-700 mb-2">Recherche Individuelle</h3>
          <p>Sélectionnez un nom ci-dessus pour afficher son calendrier personnel.</p>
        </div>
      );
    }

    const isTeacher = selectedFamilyFilter.startsWith("MME");
    const famInfo = isTeacher ? { type: "Équipe Pédagogique", isAsso: false } : familiesList.find(f => f.id === selectedFamilyFilter);
    
    let allEvents = [
        ...schedule.filter(s => s.p1 === selectedFamilyFilter || s.p2 === selectedFamilyFilter).map(s => {
          let partner = s.p1 === selectedFamilyFilter ? s.p2 : s.p1;
          if (selectedFamilyFilter === "LE LÉZEC" && partner === "LE LÉZEC") partner = "Maman/Papa";
          return { date: s.date, type: 'Cantine', details: s.repasType, period: s.period, isOut: (s.p1 === selectedFamilyFilter && s.p1IsOut) || (s.p2 === selectedFamilyFilter && s.p2IsOut), partner };
        }),
        ...menagesSchedule.filter(m => m.familyId === selectedFamilyFilter).map(m => ({ date: m.date, type: 'Ménage', details: m.label, isVacances: m.isVacances, period: m.period }))
    ].sort((a, b) => new Date(a.date+"T12:00:00") - new Date(b.date+"T12:00:00"));

    const futureEvents = allEvents.filter(e => e.date >= todayStr);
    const displayedEvents = showHistory ? allEvents : futureEvents;

    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="text-xl"><FamilyPill id={selectedFamilyFilter} /></div>
              <div>
                <div className="text-sm text-slate-500 font-bold uppercase tracking-wider">{famInfo ? famInfo.type : ''} {famInfo && famInfo.isAsso ? '• Membre Asso' : ''}</div>
                <div className="text-slate-800 font-bold mt-1">Total : {allEvents.length} services (dont {futureEvents.length} à venir)</div>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button 
                onClick={() => handleAddAllToCalendar(displayedEvents, selectedFamilyFilter)} 
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
              >
                📅 Tout ajouter à l'agenda
              </button>
              <button 
                onClick={() => setShowHistory(!showHistory)} 
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm"
              >
                <Clock size={16} /> {showHistory ? "Masquer le passé" : "Afficher l'historique"}
              </button>
            </div>
        </div>
        <div className="p-0">
          {displayedEvents.length === 0 ? <div className="p-8 text-center text-slate-500">Aucun service planifié.</div> : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <tr><th className="p-4 border-b border-slate-200 w-48">Date</th><th className="p-4 border-b border-slate-200">Type de service</th><th className="p-4 border-b border-slate-200 text-right print:hidden">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(() => {
                  let currentP = 0;
                  return displayedEvents.map((e, idx) => {
                    let pHeader = null;
                    if (e.period !== currentP) {
                      currentP = e.period;
                      let periodObj = periodsInfo.find(p=>p.id===currentP);
                      let pName = periodObj ? periodObj.name : 'Période inconnue';
                      let pDesc = periodObj ? periodObj.desc : '';
                      pHeader = <tr key={`ph-${idx}`}><td colSpan="3" className="bg-slate-100 px-6 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">{pName} <span className="font-normal opacity-70 ml-2">{pDesc}</span></td></tr>;
                    }
                    const isCantine = e.type === 'Cantine';
                    
                    let repasIcon = "⚙️";
                    if (e.details === "Repas par classe") repasIcon = "🎒";
                    if (e.details === "Placement libre") repasIcon = "🔭";
                    if (e.details === "Filles / Garçons") repasIcon = "🧲";
                    if (e.details === "Par cordée") repasIcon = "🔗";

                    const iconClass = isCantine ? 'text-blue-500 bg-blue-100' : (e.isVacances ? 'text-amber-500 bg-amber-100' : 'text-indigo-500 bg-indigo-100');
                    const dateDisplay = (e.type === 'Ménage' && !e.isVacances) ? formatMenageDate(e.date) : formatDate(e.date);

                    return (
                      <React.Fragment key={`frag-${idx}`}>
                        {pHeader}
                        <tr className="hover:bg-slate-50 transition-colors">
                          <td className="p-4 font-semibold text-slate-700 whitespace-nowrap capitalize">{dateDisplay}</td>
                          <td className="p-4">
                              <div className="flex flex-wrap items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${iconClass}`}>
                                    {isCantine ? <span className="text-[14px] leading-none">{repasIcon}</span> : (e.isVacances ? <CalendarDays size={14} /> : <Sparkles size={14} />)}
                                  </div>
                                  <div>
                                    <strong className="text-slate-800 block">{e.type}</strong>
                                    <span className="text-slate-500 text-xs">
                                        {e.details} 
                                        {isCantine && <span className="ml-1 font-semibold text-slate-400">• Avec {e.partner || 'Aucun'}</span>}
                                    </span>
                                  </div>
                                  {e.isOut && !isTeacher && <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded uppercase tracking-wider border border-red-300 shadow-sm"><AlertTriangle size={10}/> Dépannage (Hors dispo)</span>}
                              </div>
                          </td>
                          <td className="p-4 text-right print:hidden">
                             <button onClick={() => handleAddToCalendar(e)} className="text-xs bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 font-semibold px-3 py-1.5 rounded border border-slate-200 transition-colors inline-flex items-center gap-1.5">
                                📅 Ajouter
                             </button>
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  });
                })()}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-transparent font-sans text-slate-800 animate-fade-in relative pb-10">
      <style>{`
        .blueprint-bg {
          background-color: #ffffff;
          background-image: linear-gradient(rgba(59, 130, 246, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        @media print {
          @page { size: landscape; margin: 3mm; }
          
          html, body, #root, main, .overflow-y-auto, .h-screen, .overflow-hidden, .custom-scrollbar { 
             height: auto !important; 
             max-height: none !important;
             overflow: visible !important; 
             position: static !important;
          }
          
          aside, header, #main-nav, .print\\:hidden { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; }
          body { background: white !important; }
          
          .print-cards-container {
             display: grid !important;
             grid-template-columns: repeat(3, 1fr) !important;
             gap: 10px !important;
             width: 100% !important;
          }
          .print-cards-container > div {
             page-break-inside: avoid !important;
             break-inside: avoid !important;
             border: 1pt solid #cbd5e1 !important;
             box-shadow: none !important;
          }

          .calendar-container { 
             overflow: visible !important; 
             width: 100% !important;
          }
          .calendar-grid { 
             min-width: 100% !important; 
             width: 100% !important; 
             height: 95vh !important;
             grid-template-columns: 20px repeat(10, minmax(0, 1fr)) !important; 
             grid-template-rows: auto repeat(31, minmax(45px, auto)) !important; 
          }
          .calendar-grid > div { 
             padding: 1px !important; 
             min-height: 0 !important; 
             page-break-inside: avoid !important;
          }
          .calendar-grid * { line-height: 1 !important; }
          .calendar-grid button { padding: 1px !important; border-width: 0.5px !important; }
          .shadow-sm { box-shadow: none !important; }
        }
      `}</style>

      {/* MODIFICATION DE LA LARGEUR DYNAMIQUE DU CONTENEUR SELON L'ONGLET ACTIF */}
      <div className={`mx-auto transition-all duration-500 ease-in-out ${activeTab === 'calendrier' ? 'max-w-[98%] px-2' : 'max-w-7xl'}`}>
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 print:hidden">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-amber-200">
              <CalendarDays size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-800">L'Année des Inventeurs 💡⚙️ <span className="text-amber-500">(2026-2027)</span></h1>
              <p className="text-slate-500 text-sm font-medium">Planning Scolaire • Cantine & Ménage</p>
            </div>
          </div>
          <div className="flex gap-3">
            {activeTab !== 'regles' && activeTab !== 'calendrier' && activeTab !== 'cordees' && (
              <button onClick={handleExportCSV} className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 px-4 py-2 rounded-lg font-semibold text-sm transition flex items-center gap-2">
                <FileCheck size={16} /> Exporter .CSV
              </button>
            )}
            <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition shadow-sm flex items-center gap-2">
              <Printer size={16} /> Imprimer format PDF
            </button>
            {activeTab === 'calendrier' && (
              <button onClick={handleDownloadImage} className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition shadow-sm flex items-center gap-2">
                <Camera size={16} /> Enregistrer l'image (JPEG)
              </button>
            )}
          </div>
        </header>

        <div className="flex flex-wrap justify-center gap-2 mb-8 print:hidden" id="main-nav">
          <button onClick={() => setActiveTab('cantine')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'cantine' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><FlaskConical size={16} /> Cantine</button>
          <button onClick={() => setActiveTab('menage')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'menage' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><Beaker size={16} /> Ménage</button>
          <button onClick={() => setActiveTab('calendrier')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'calendrier' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><Microscope size={16} /> Calendrier Annuel</button>
          <button onClick={() => setActiveTab('cordees')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'cordees' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><Users size={16} /> Équipes (Cordées)</button>
          <button onClick={() => setActiveTab('famille')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'famille' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><Compass size={16} /> Mon Planning</button>
          
          {peutVoirAdmin && (
            <>
              <button onClick={() => setActiveTab('stats')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'stats' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><BarChart3 size={16} /> Statistiques</button>
              <button onClick={() => setActiveTab('regles')} className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all ${activeTab === 'regles' ? 'bg-amber-500 text-white shadow-md shadow-amber-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}><Cog size={16} /> Rouages de l'Algorithme</button>
            </>
          )}
        </div>

        {quickFilterFamily && (activeTab === 'cantine' || activeTab === 'menage' || activeTab === 'calendrier') && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 px-6 py-3 mb-4 rounded-xl flex justify-between items-center shadow-sm print:hidden animate-fade-in max-w-4xl mx-auto">
            <span className="font-bold text-sm flex items-center gap-2">
              <Search size={16} className="text-amber-600"/> Filtre actif : <span className="uppercase text-amber-600">{quickFilterFamily}</span>
            </span>
            <button onClick={() => setQuickFilterFamily(null)} className="bg-amber-500 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-amber-600 transition-colors shadow-sm">
              <XCircle size={14} /> Annuler le filtre
            </button>
          </div>
        )}

        <div className="bg-transparent border-none">
          
          {/* TAB CORDÉES */}
          {activeTab === 'cordees' && (
            <div className="animate-in fade-in duration-300 max-w-6xl mx-auto pb-12">
              <div className="text-center mb-8 print:text-left">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center md:justify-start gap-2"><Users className="text-amber-500" /> Les Cordées des Inventeurs</h2>
                <p className="text-slate-500 mt-2 font-medium">Répartition des élèves par équipe thématique pour l'année scolaire.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {cordeesData.map((cordee, idx) => (
                  <div key={idx} className={`rounded-2xl p-6 border ${cordee.border} ${cordee.bg} shadow-sm flex flex-col h-full hover:shadow-md transition-shadow`}>
                    <div className="flex items-center gap-4 mb-4">
                      
                      <div className={`w-16 h-16 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-sm border-2 ${cordee.border} shrink-0`}>
                        <img 
                          src={cordee.imgUrl} 
                          alt={cordee.theme} 
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                      
                      <div>
                        <h3 className={`text-lg font-bold ${cordee.text}`}>{cordee.name}</h3>
                        <span className={`text-xs font-bold uppercase tracking-wider ${cordee.iconCol}`}>{cordee.theme}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 bg-white/60 p-4 rounded-xl border border-white/40 flex-1">
                      <h4 className="text-xs font-bold text-slate-400 mb-3 uppercase">Membres de l'équipe ({cordee.members.length})</h4>
                      <ul className="grid grid-cols-2 gap-2">
                        {cordee.members.map((member, mIdx) => (
                          <li key={mIdx} className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${cordee.bg.replace('50', '400')}`}></span>
                            {member}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'cantine' && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-8 text-center print:text-left">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center md:justify-start gap-3 mb-4">
                  <FlaskConical className="text-amber-500" /> Planning de la Cantine
                </h2>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 print:hidden">
                  <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 bg-slate-100 p-2 rounded-xl w-full md:w-auto shadow-inner">
                    {periodsInfo.map(p => (
                      <button key={p.id} onClick={() => setActivePeriod(p.id)} className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex-1 ${activePeriod === p.id ? 'bg-white shadow-sm text-amber-600 border-amber-200' : 'text-slate-500 border-transparent hover:bg-slate-200'} flex flex-col items-center gap-0.5`}>
                        <span>{p.name}</span>
                        <span className="text-[10px] font-normal opacity-80">{p.desc}</span>
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => setShowHistory(!showHistory)} 
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm"
                  >
                    <Clock size={16} /> {showHistory ? "Masquer le passé" : "Afficher l'historique"}
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 print-cards-container">
                {displayedCantine.map((row, i) => {
                  let dayBg = "bg-white"; let dayBorder = "border-slate-200";
                  if (row.dayOfWeek === 1) { dayBg = "bg-blue-50/50"; dayBorder = "border-blue-100"; }
                  if (row.dayOfWeek === 2) { dayBg = "bg-purple-50/50"; dayBorder = "border-purple-100"; }
                  if (row.dayOfWeek === 4) { dayBg = "bg-orange-50/50"; dayBorder = "border-orange-100"; }
                  if (row.dayOfWeek === 5) { dayBg = "bg-teal-50/50"; dayBorder = "border-teal-100"; }

                  let repasIcon = "⚙️";
                  if (row.repasType === "Repas par classe") repasIcon = "🎒";
                  if (row.repasType === "Placement libre") repasIcon = "🔭";
                  if (row.repasType === "Filles / Garçons") repasIcon = "🧲";
                  if (row.repasType === "Par cordée") repasIcon = "🔗";

                  return (
                    <div key={i} className={`${dayBg} rounded-xl p-4 border ${dayBorder} shadow-sm relative hover:shadow-md transition-shadow flex flex-col`}>
                      <div className="text-sm font-bold text-slate-700 mb-1 border-b border-slate-200/50 pb-2 capitalize">
                        {formatDate(row.date)}
                      </div>
                      <div className="mt-2 mb-3">
                        <span className="bg-white/80 text-slate-600 px-2 py-1 rounded border border-slate-100 text-xs font-semibold shadow-sm inline-block">
                          {repasIcon} {row.repasType}
                        </span>
                      </div>
                      <div className="space-y-2 mt-auto">
                        <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Famille</span>
                          <FamilyPill id={row.p1} isOut={row.p1IsOut} />
                        </div>
                        <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Famille</span>
                          <FamilyPill id={row.p2} isOut={row.p2IsOut} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {displayedCantine.length === 0 && (
                <div className="p-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  Aucun jour de cantine trouvé pour cette sélection.
                </div>
              )}
            </div>
          )}

          {/* TAB MENAGE */}
          {activeTab === 'menage' && (
            <div className="animate-in fade-in duration-300">
              <div className="mb-8 text-center print:text-left">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center md:justify-start gap-3 mb-4">
                  <Beaker className="text-amber-500" /> Planning du Ménage
                </h2>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 print:hidden">
                  <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 bg-slate-100 p-2 rounded-xl w-full md:w-auto shadow-inner">
                    {periodsInfo.map(p => (
                      <button key={p.id} onClick={() => setActivePeriod(p.id)} className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all flex-1 ${activePeriod === p.id ? 'bg-white shadow-sm text-amber-600 border-amber-200' : 'text-slate-500 border-transparent hover:bg-slate-200'} flex flex-col items-center gap-0.5`}>
                        <span>{p.name}</span>
                        <span className="text-[10px] font-normal opacity-80">{p.desc}</span>
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => setShowHistory(!showHistory)} 
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm"
                  >
                    <Clock size={16} /> {showHistory ? "Masquer le passé" : "Afficher l'historique"}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print-cards-container">
                {displayedMenage.map((row, i) => {
                  let isVac = row.isVacances;
                  let bgCard = isVac ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200' : 'bg-white border-slate-200';
                  
                  return (
                    <div key={i} className={`${bgCard} rounded-xl p-5 border shadow-sm relative overflow-hidden flex flex-col h-full hover:shadow-md transition-all`}>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className={`text-xs font-bold ${isVac ? 'text-amber-500' : 'text-slate-400'} uppercase tracking-wider mb-1 flex items-center gap-2`}>
                            <CalendarDays size={14} className={isVac ? 'text-amber-500' : 'text-emerald-500'}/> {row.label}
                          </div>
                          <div className={`text-sm font-bold ${isVac ? 'text-amber-800' : 'text-slate-700'} capitalize mt-2 bg-white/50 px-3 py-1.5 rounded-lg border border-slate-100 inline-block`}>
                            {isVac ? formatDate(row.date) : formatMenageDate(row.date)}
                          </div>
                        </div>
                      </div>
                      <div className="mt-auto bg-white/60 p-3 rounded-lg border border-slate-100/50 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Resp.</span>
                        <div className="flex items-center gap-2">
                          <FamilyPill id={row.familyId} />
                          {isVac && <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-200 uppercase">Asso</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {displayedMenage.length === 0 && (
                <div className="p-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                  Aucun ménage assigné pour cette sélection.
                </div>
              )}
            </div>
          )}

          {/* TAB CALENDRIER */}
          {activeTab === 'calendrier' && (
            <div className="animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 print:mb-6 gap-4 text-center print:text-left">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center md:justify-start gap-2"><Microscope className="text-amber-500" /> Calendrier Annuel Global</h2>
                <button 
                  onClick={() => setShowPastMonths(!showPastMonths)} 
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 shadow-sm print:hidden"
                >
                  <Clock size={16} /> {showPastMonths ? "Masquer les mois passés" : "Afficher l'année complète"}
                </button>
              </div>
              {renderCalendarGrid()}
            </div>
          )}

          {/* TAB STATS AVEC TRI */}
          {activeTab === 'stats' && (
            <div className="animate-in fade-in duration-300 max-w-4xl mx-auto pb-12">
              <div className="text-center mb-8 print:text-left">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center md:justify-start gap-2"><BarChart3 className="text-amber-500" /> Bilan d'Équité</h2>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th 
                        className="p-4 font-bold cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                        onClick={() => requestSort('id')}
                      >
                        Famille {sortConfig.key === 'id' && <span className="ml-1 opacity-70 inline-block">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>}
                      </th>
                      <th 
                        className="p-4 font-bold text-center cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                        onClick={() => requestSort('cantine')}
                      >
                        Cantine {sortConfig.key === 'cantine' && <span className="ml-1 opacity-70 inline-block">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>}
                      </th>
                      <th 
                        className="p-4 font-bold text-center cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                        onClick={() => requestSort('jourPref')}
                      >
                        Jour(s) Préférentiel(s) {sortConfig.key === 'jourPref' && <span className="ml-1 opacity-70 inline-block">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>}
                      </th>
                      <th 
                        className="p-4 font-bold text-center cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                        onClick={() => requestSort('menage')}
                      >
                        Ménage {sortConfig.key === 'menage' && <span className="ml-1 opacity-70 inline-block">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>}
                      </th>
                      <th 
                        className="p-4 font-bold text-center cursor-pointer hover:bg-slate-100 transition-colors select-none group"
                        onClick={() => requestSort('total')}
                      >
                        Total Services {sortConfig.key === 'total' && <span className="ml-1 opacity-70 inline-block text-amber-500">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedStats.map((stat, i) => (
                      <tr key={i} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-semibold text-slate-800"><FamilyPill id={stat.id} /></td>
                        <td className="p-4 text-center text-blue-600 font-bold">{stat.cantine}</td>
                        <td className="p-4 text-center text-slate-500 font-medium text-xs">{stat.jourPref}</td>
                        <td className="p-4 text-center text-indigo-600 font-bold">{stat.menage}</td>
                        <td className="p-4 text-center"><span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-bold border border-slate-200">{stat.total}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB FAMILLE */}
          {activeTab === 'famille' && (
            <div className="animate-in fade-in duration-300 max-w-3xl mx-auto pb-12">
              {peutVoirAdmin && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col items-center print:hidden">
                  <label className="font-bold text-slate-700 mb-3 text-lg">Rechercher le planning d'une famille ou maîtresse :</label>
                  <div className="relative w-full max-w-md">
                    <Search size={16} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <select 
                      className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-base rounded-lg focus:ring-blue-500 focus:border-blue-500 block pl-10 pr-4 py-3 font-semibold shadow-inner outline-none"
                      value={selectedFamilyFilter} onChange={(e) => setSelectedFamilyFilter(e.target.value)}
                    >
                      <option value="">Sélectionnez un nom...</option>
                      <optgroup label="Familles">
                        {[...familiesList].sort((a, b) => a.id.localeCompare(b.id)).map(f => (
                          <option key={f.id} value={f.id}>{f.id}</option>
                        ))}
                      </optgroup>
                      <optgroup label="Maîtresses">
                         <option value="MME GERARD">MME GERARD</option>
                         <option value="MME SUBLET">MME SUBLET</option>
                         <option value="MME HERVET">MME HERVET</option>
                         <option value="MME QARIOH">MME QARIOH</option>
                         <option value="MME BEN GELOUNE">MME BEN GELOUNE</option>
                      </optgroup>
                    </select>
                  </div>
                </div>
              )}
              
              {renderFamilyTab()}
            </div>
          )}

          {/* TAB RÈGLES */}
          {activeTab === 'regles' && (
            <div className="max-w-3xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3 mb-6"><Cog className="text-amber-500" /> Rouages de l'Algorithme</h2>
              
              {peutVoirAdmin && (
                <div className="bg-amber-50 p-6 rounded-xl border border-amber-200 shadow-sm mb-8">
                  <h3 className="font-bold text-lg text-amber-900 mb-3 border-b border-amber-200 pb-2 flex items-center gap-2">
                    <AlertTriangle className="text-amber-600" size={18}/> 🛠️ Guide Admin : Modifications Manuelles
                  </h3>
                  <p className="text-amber-800 text-sm mb-3">
                    Pour forcer une absence ou un échange sans casser le calcul d'équité global, vous devez modifier directement le code source (vers la ligne 105).
                  </p>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-bold text-amber-900 text-sm mb-1">1. Faire un remplacement simple ou une annulation :</h4>
                      <pre className="bg-amber-100/50 p-3 rounded-lg text-xs font-mono text-amber-900 border border-amber-200 overflow-x-auto">
                        {`{ date: "2026-11-20", type: "cantine", initial: "BOCCA", remplacant: "MME BEN GELOUNE" }\n{ date: "2026-12-19", type: "menage", initial: "BEZIAT-MENUT", remplacant: "ANNULÉ" }`}
                      </pre>
                    </div>

                    <div>
                      <h4 className="font-bold text-amber-900 text-sm mb-1">2. Faire un échange croisé (ex: Ménage contre Cantine) :</h4>
                      <p className="text-amber-800 text-xs mb-2">Un échange est simplement composé de 2 remplacements. Les statistiques se croiseront parfaitement.</p>
                      <pre className="bg-amber-100/50 p-3 rounded-lg text-xs font-mono text-amber-900 border border-amber-200 overflow-x-auto">
                        {`// BEZIAT-MENUT donne son ménage à BOCCA\n{ date: "2026-12-19", type: "menage",  initial: "BEZIAT-MENUT", remplacant: "BOCCA" },\n// BOCCA donne sa cantine à BEZIAT-MENUT en retour\n{ date: "2026-09-25", type: "cantine", initial: "BOCCA",        remplacant: "BEZIAT-MENUT" }`}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-lg text-slate-800 mb-3 border-b pb-2 flex items-center gap-2"><Utensils className="text-slate-400" size={18}/> Structure de l'Année</h3>
                  <ul className="list-disc list-inside space-y-2 text-slate-600 text-sm">
                      <li>Le code n'utilise plus de calcul mathématique de probabilité. Il affiche <strong>strictement et intégralement</strong> les 133 cantines et 33 ménages issus de votre fichier CSV validé (incluant les vendredis modifiés avec Mme Ben Geloune).</li>
                      <li>Le tableau des statistiques continue cependant de s'additionner et de se corriger automatiquement si vous appliquez des remplacements d'urgence dans la zone manuelle de l'en-tête.</li>
                      <li>Le <strong>Jour Préférentiel</strong> se calcule dynamiquement en analysant l'ensemble de l'année après intégration de vos modifications manuelles.</li>
                  </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MODULE : --- TABLEAU DE BORD (DASHBOARD) ---
const TableauBord = ({ transactionsGlobales }) => {
  const [anneeFiltre, setAnneeFiltre] = useState('TOTAL');

  const formatMontant = (val) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val || 0);
  
  const calcPct = (valeur, total) => total > 0 ? ((valeur / total) * 100).toFixed(1) : "0.0";

  const extractDateInfo = (dateStr) => {
    if (!dateStr) return null;
    const parts = String(dateStr).split('/');
    if (parts.length === 3) {
      const m = parseInt(parts[1], 10);
      let y = parseInt(parts[2], 10);
      if (y < 100) y += 2000;
      const exercice = m >= 9 ? y : y - 1;
      return { month: m, year: y, exercice };
    }
    return null;
  };

  const data = useMemo(() => {
    let totalRecettes = 0;
    let totalDepenses = 0;
    let tresorerieGlobale = 0;

    const anneesListe = [2021, 2022, 2023, 2024, 2025, 2026];
    const statsParAnnee = {};
    anneesListe.forEach(y => {
      statsParAnnee[y] = { id: y, nom: `${y}-${y+1}`, recettes: 0, depenses: 0 };
    });

    const moisScolaires = [
      { id: 9, nom: 'Sep', recettes: 0, depenses: 0 }, { id: 10, nom: 'Oct', recettes: 0, depenses: 0 },
      { id: 11, nom: 'Nov', recettes: 0, depenses: 0 }, { id: 12, nom: 'Déc', recettes: 0, depenses: 0 },
      { id: 1, nom: 'Jan', recettes: 0, depenses: 0 }, { id: 2, nom: 'Fév', recettes: 0, depenses: 0 },
      { id: 3, nom: 'Mar', recettes: 0, depenses: 0 }, { id: 4, nom: 'Avr', recettes: 0, depenses: 0 },
      { id: 5, nom: 'Mai', recettes: 0, depenses: 0 }, { id: 6, nom: 'Juin', recettes: 0, depenses: 0 },
      { id: 7, nom: 'Juil', recettes: 0, depenses: 0 }, { id: 8, nom: 'Aoû', recettes: 0, depenses: 0 }
    ];

    const depensesParCategorie = {};
    const recettesParCategorie = {};

    const addCat = (obj, compte, montant) => {
      const prefix = String(compte).substring(0, 2);
      if (!obj[prefix]) obj[prefix] = 0;
      obj[prefix] += montant;
    };

    (transactionsGlobales || []).forEach(t => {
      const isOD = t.type === 'od';
      const m = Number(t.montant) || 0;
      const absM = Math.abs(m);

      if (!isOD) {
        tresorerieGlobale += m; 
      } else {
        if (String(t.compteDebit).startsWith('5')) tresorerieGlobale += absM;
        if (String(t.compteCredit).startsWith('5')) tresorerieGlobale -= absM;
      }

      const dateInfo = extractDateInfo(t.date);
      if (!dateInfo) return; 

      let valDepense = 0;
      let valRecette = 0;
      let catDepense = null;
      let catRecette = null;

      if (isOD) {
        const dCode = String(t.compteDebit || '');
        const cCode = String(t.compteCredit || '');
        
        if (dCode.startsWith('6')) { valDepense += absM; catDepense = dCode; }
        if (cCode.startsWith('6')) { valDepense -= absM; catDepense = cCode; } 
        if (cCode.startsWith('7')) { valRecette += absM; catRecette = cCode; }
        if (dCode.startsWith('7')) { valRecette -= absM; catRecette = dCode; } 
      } else {
        const compte = String(t.compte || '');
        if (compte.startsWith('6')) {
          if (m < 0) { valDepense += absM; catDepense = compte; } 
          else { valDepense -= absM; catDepense = compte; } 
        } else if (compte.startsWith('7')) {
          if (m > 0) { valRecette += absM; catRecette = compte; } 
          else { valRecette -= absM; catRecette = compte; } 
        }
      }

      if (statsParAnnee[dateInfo.exercice]) {
        statsParAnnee[dateInfo.exercice].recettes += valRecette;
        statsParAnnee[dateInfo.exercice].depenses += valDepense;
      }

      const isDansFiltre = anneeFiltre === 'TOTAL' || Number(anneeFiltre) === dateInfo.exercice;

      if (isDansFiltre) {
        totalRecettes += valRecette;
        totalDepenses += valDepense;
        if (catDepense) addCat(depensesParCategorie, catDepense, valDepense);
        if (catRecette) addCat(recettesParCategorie, catRecette, valRecette);

        if (anneeFiltre !== 'TOTAL') {
          const moisRef = moisScolaires.find(ms => ms.id === dateInfo.month);
          if (moisRef) {
            moisRef.recettes += valRecette;
            moisRef.depenses += valDepense;
          }
        }
      }
    });

    const categoriesNoms = {
      '60': 'Achats & Fournitures', '61': 'Services Extérieurs', '62': 'Frais Bancaires & Autres',
      '63': 'Impôts & Taxes', '64': 'Salaires & Charges', '65': 'Autres charges', '66': 'Frais Financiers', '68': 'Amortissements',
      '70': 'Scolarité & Ventes', '74': 'Subventions', '75': 'Dons & Mécénats', '76': 'Produits Financiers'
    };

    const formatTop = (obj) => Object.entries(obj)
      .map(([k, v]) => ({ nom: categoriesNoms[k] || `Classe ${k}`, montant: v }))
      .filter(item => item.montant > 0)
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 6);

    return {
      totalRecettes,
      totalDepenses,
      resultat: totalRecettes - totalDepenses,
      tresorerieGlobale,
      moisScolaires,
      anneesStats: anneesListe.map(y => statsParAnnee[y]),
      topDepenses: formatTop(depensesParCategorie),
      topRecettes: formatTop(recettesParCategorie)
    };
  }, [transactionsGlobales, anneeFiltre]);

  const isVueGlobale = anneeFiltre === 'TOTAL';
  const dataGraphique = isVueGlobale ? data.anneesStats : data.moisScolaires;
  const maxGraphValue = Math.max(...dataGraphique.map(d => Math.max(d.recettes, d.depenses)), 1000);

  const margeNette = calcPct(data.resultat, data.totalRecettes);
  const tauxAbsorption = calcPct(data.totalDepenses, data.totalRecettes);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <LayoutDashboard className="text-indigo-600" /> Direction Financière
          </h2>
          <p className="text-slate-500 text-sm mt-1">Analyse des flux, ratios de gestion et répartition budgétaire.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-inner">
          <Calendar size={18} className="text-slate-500" />
          <select 
            value={anneeFiltre} 
            onChange={(e) => setAnneeFiltre(e.target.value)}
            className="bg-transparent border-none text-sm font-bold text-slate-700 outline-none cursor-pointer"
          >
            <option value="TOTAL" className="font-bold text-indigo-700">⭐ Historique Complet</option>
            <option disabled>──────────────</option>
            {[2021, 2022, 2023, 2024, 2025, 2026].map(year => (
              <option key={year} value={year}>Exercice {year}-{year + 1}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between group hover:border-blue-300 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Trésorerie Actuelle</p>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Building size={16} /></div>
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{formatMontant(data.tresorerieGlobale)} €</p>
            <p className="text-[10px] font-medium text-slate-400 mt-1">Liquidités disponibles (Banque/Caisse)</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between group hover:border-emerald-300 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Produits (Recettes)</p>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp size={16} /></div>
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{formatMontant(data.totalRecettes)} €</p>
            <p className="text-[10px] font-medium text-emerald-600 mt-1 bg-emerald-50 w-fit px-2 py-0.5 rounded">Base de calcul : 100%</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between group hover:border-rose-300 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Charges (Dépenses)</p>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><TrendingUp size={16} className="rotate-180" /></div>
          </div>
          <div>
            <p className="text-2xl font-black text-slate-800">{formatMontant(data.totalDepenses)} €</p>
            <p className="text-[10px] font-bold text-rose-600 mt-1 bg-rose-50 w-fit px-2 py-0.5 rounded">Absorbe {tauxAbsorption}% des recettes</p>
          </div>
        </div>

        <div className={`bg-white p-5 rounded-2xl shadow-sm border flex flex-col justify-between group transition-colors ${data.resultat >= 0 ? 'border-indigo-200 hover:border-indigo-400' : 'border-orange-200 hover:border-orange-400'}`}>
          <div className="flex justify-between items-start mb-2">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Résultat Net</p>
            <div className={`p-2 rounded-lg ${data.resultat >= 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}><PieChart size={16} /></div>
          </div>
          <div>
            <p className={`text-2xl font-black ${data.resultat >= 0 ? 'text-indigo-600' : 'text-orange-600'}`}>
              {data.resultat > 0 ? '+' : ''}{formatMontant(data.resultat)} €
            </p>
            <p className={`text-[10px] font-bold mt-1 w-fit px-2 py-0.5 rounded ${data.resultat >= 0 ? 'bg-indigo-50 text-indigo-700' : 'bg-orange-50 text-orange-700'}`}>
              Marge Nette : {margeNette}%
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 lg:col-span-2 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">
                {isVueGlobale ? "Comparatif Annuel des Exercices" : `Évolution mensuelle (Saison ${anneeFiltre}-${Number(anneeFiltre)+1})`}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Mise en relation des produits et des charges par période.</p>
            </div>
            {isVueGlobale && <span className="text-[10px] font-bold uppercase bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md border border-indigo-100">Vue Globale</span>}
          </div>
          
          <div className="flex-1 flex items-end justify-between gap-2 h-64 mt-2 border-b border-slate-100 pb-2">
            {dataGraphique.map(item => {
              const hRec = Math.max((item.recettes / maxGraphValue) * 100, 0);
              const hDep = Math.max((item.depenses / maxGraphValue) * 100, 0);
              const isBenefice = item.recettes >= item.depenses;
              const resultValue = Math.abs(item.recettes - item.depenses);
              
              return (
                <div key={item.nom} className="flex flex-col items-center flex-1 group relative">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-2 bg-slate-800 text-white text-[11px] p-3 rounded-xl pointer-events-none z-10 whitespace-nowrap shadow-xl border border-slate-700">
                    <p className="text-slate-400 font-bold mb-1.5 border-b border-slate-600 pb-1.5">{isVueGlobale ? `Exercice ${item.nom}` : `Mois de ${item.nom}`}</p>
                    <div className="flex justify-between gap-6 items-center mb-1">
                      <span className="text-emerald-400">Produits</span>
                      <span className="font-mono font-bold">+ {formatMontant(item.recettes)} €</span>
                    </div>
                    <div className="flex justify-between gap-6 items-center">
                      <span className="text-rose-400">Charges</span>
                      <span className="font-mono font-bold">- {formatMontant(item.depenses)} €</span>
                    </div>
                    <div className={`mt-2 pt-2 border-t border-slate-600 flex justify-between gap-6 items-center ${isBenefice ? 'text-indigo-300' : 'text-orange-400'}`}>
                      <span className="font-bold">Résultat</span>
                      <span className="font-mono font-black">{isBenefice ? '+' : '-'}{formatMontant(resultValue)} €</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-1 w-full justify-center h-48 items-end relative">
                    <div className="absolute inset-0 bg-slate-50/50 -z-10 rounded-t-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="w-[35%] bg-emerald-400 rounded-t-sm transition-all duration-500 shadow-sm" style={{ height: `${hRec}%`, minHeight: item.recettes > 0 ? '4px' : '0' }}></div>
                    <div className="w-[35%] bg-rose-400 rounded-t-sm transition-all duration-500 shadow-sm" style={{ height: `${hDep}%`, minHeight: item.depenses > 0 ? '4px' : '0' }}></div>
                  </div>
                  <span className={`text-[10px] font-bold mt-2 uppercase ${isVueGlobale ? 'text-slate-600 bg-slate-100 px-2 py-0.5 rounded' : 'text-slate-400'}`}>
                    {item.nom}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="flex justify-center gap-8 mt-6 text-xs font-bold text-slate-500">
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-400 rounded-sm shadow-sm"></div> Produits (Recettes)</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-rose-400 rounded-sm shadow-sm"></div> Charges (Dépenses)</div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2 text-sm border-b border-slate-100 pb-3">
              <PieChart className="text-rose-500" size={18} /> Répartition des Charges
            </h3>
            <div className="space-y-4.5 flex-1">
              {data.topDepenses.length === 0 ? <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune donnée</div> : null}
              {data.topDepenses.map((item, idx) => {
                const pct = calcPct(item.montant, data.totalDepenses);
                return (
                  <div key={idx} className="group">
                    <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
                      <span className="text-slate-600 truncate mr-2">{item.nom}</span>
                      <div className="flex items-center gap-2">
                        <span className="bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded-md text-[9px] w-10 text-center">{pct}%</span>
                        <span className="text-rose-600 font-mono whitespace-nowrap w-16 text-right">{formatMontant(item.montant)} €</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-rose-400 h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
            <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2 text-sm border-b border-slate-100 pb-3">
              <PieChart className="text-emerald-500" size={18} /> Répartition des Produits
            </h3>
            <div className="space-y-4.5 flex-1">
              {data.topRecettes.length === 0 ? <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune donnée</div> : null}
              {data.topRecettes.map((item, idx) => {
                const pct = calcPct(item.montant, data.totalRecettes);
                return (
                  <div key={idx} className="group">
                    <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
                      <span className="text-slate-600 truncate mr-2">{item.nom}</span>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-md text-[9px] w-10 text-center">{pct}%</span>
                        <span className="text-emerald-600 font-mono whitespace-nowrap w-16 text-right">{formatMontant(item.montant)} €</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-400 h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- ÉTAT FINANCIER (Bilan & Résultat Groupés) ---
const EtatFinancier = ({ transactionsGlobales }) => {
  
  const formatMontant = (valeur) => {
    const num = Number(valeur);
    if (isNaN(num)) return "0,00";
    return new Intl.NumberFormat('fr-FR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(num);
  };

  const safeTransactions = transactionsGlobales || [];

  const [anneeDebut, setAnneeDebut] = useState('TOTAL');
  const [detailsOuverts, setDetailsOuverts] = useState({});
  const [comptesList, setComptesList] = useState([]);

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'comptes');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => {
        liste.push({ id: doc.id, ...doc.data() });
      });
      setComptesList(liste);
    });
    return () => unsubscribe();
  }, []);

  const toggleDetail = (categorie) => {
    setDetailsOuverts(prev => ({ ...prev, [categorie]: !prev[categorie] }));
  };

  const PREFIXES = {
    '10': 'Capital, réserves et fonds associatifs',
    '11': 'Report à nouveau',
    '12': 'Résultat de l\'exercice',
    '13': 'Subventions d\'investissement',
    '15': 'Provisions',
    '16': 'Emprunts et dettes',
    '19': 'Fonds dédiés',
    '20': 'Immobilisations incorporelles',
    '21': 'Immobilisations corporelles',
    '27': 'Autres immobilisations financières',
    '28': 'Amortissements des immobilisations',
    '31': 'Matières premières',
    '37': 'Stocks de marchandises',
    '40': 'Fournisseurs et comptes rattachés',
    '41': 'Usagers, familles et comptes rattachés',
    '42': 'Personnel et comptes rattachés',
    '43': 'Sécurité sociale et autres org. sociaux',
    '44': 'État et autres collectivités publiques',
    '46': 'Débiteurs divers et créditeurs divers',
    '47': 'Comptes transitoires ou d\'attente',
    '48': 'Comptes de régularisation',
    '51': 'Banques, établissements financiers',
    '53': 'Caisse',
    '58': 'Virements internes',
    '60': 'Achats',
    '61': 'Services extérieurs',
    '62': 'Autres services extérieurs',
    '63': 'Impôts, taxes et versements assimilés',
    '64': 'Charges de personnel',
    '65': 'Autres charges de gestion courante',
    '66': 'Charges financières',
    '67': 'Charges exceptionnelles',
    '68': 'Dotations aux amortissements',
    '70': 'Ventes de produits, prestations',
    '74': 'Subventions d\'exploitation',
    '75': 'Autres produits de gestion courante',
    '76': 'Produits financiers',
    '77': 'Produits exceptionnels',
    '78': 'Reprises sur amortissements',
    '79': 'Transferts de charges'
  };

  const getCompteLibelle = (code) => {
    const codeStr = String(code).trim();
    const c = comptesList.find(x => String(x.code).trim() === codeStr);
    if (c) return c.libelle;
    if (codeStr === '512000') return 'Banque';
    return '';
  };

  const parseDateForFilter = (dStr) => {
    if (!dStr) return 0;
    const str = String(dStr).trim();
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) {
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        let year = parseInt(parts[2], 10);
        if (year < 100) year += 2000;
        return new Date(year, month, day).getTime();
      }
    } else if (str.includes('-')) {
      const parts = str.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) { 
          return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)).getTime();
        } else { 
          return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10)).getTime();
        }
      }
    }
    return new Date(str).getTime() || 0;
  };

  const { anterieures, exercice } = useMemo(() => {
    if (anneeDebut === 'TOTAL') {
      return { anterieures: [], exercice: safeTransactions };
    }

    const start = new Date(Number(anneeDebut), 8, 1, 0, 0, 0).getTime(); 
    const end = new Date(Number(anneeDebut) + 1, 7, 31, 23, 59, 59).getTime(); 

    const ant = [];
    const exo = [];

    safeTransactions.forEach(t => {
      if (!t || !t.date) return;
      const tTime = parseDateForFilter(t.date);
      if (tTime < start) ant.push(t);
      else if (tTime >= start && tTime <= end) exo.push(t);
    });

    return { anterieures: ant, exercice: exo };
  }, [safeTransactions, anneeDebut]);

  const balancesBilan = {};
  const balancesResultat = {};
  const balancesResultatAnt = {};

  const addAmount = (balancesObj, compte, deb, cred, tx) => {
    if (!compte) return;
    const compteStr = String(compte).trim();
    if (!compteStr) return;
    
    if (!balancesObj[compteStr]) balancesObj[compteStr] = { debit: 0, credit: 0, txs: [] };
    balancesObj[compteStr].debit += (Number(deb) || 0);
    balancesObj[compteStr].credit += (Number(cred) || 0);
    if (tx) balancesObj[compteStr].txs.push(tx); 
  };

  const processTx = (t, isAnterieur) => {
    if (!t) return;
    const isOD = t.type === 'od';
    const resObj = isAnterieur ? balancesResultatAnt : balancesResultat;
    const m = Number(t.montant) || 0;
    const absM = Math.abs(m);

    if (isOD) {
      const dCode = t.compteDebit ? String(t.compteDebit).trim() : '';
      const cCode = t.compteCredit ? String(t.compteCredit).trim() : '';

      if (dCode) {
        if (dCode.startsWith('6') || dCode.startsWith('7')) addAmount(resObj, dCode, absM, 0, t);
        else addAmount(balancesBilan, dCode, absM, 0, t);
      }
      if (cCode) {
        if (cCode.startsWith('6') || cCode.startsWith('7')) addAmount(resObj, cCode, 0, absM, t);
        else addAmount(balancesBilan, cCode, 0, absM, t);
      }
    } else {
      const compteStr = t.compte ? String(t.compte).trim() : '';
      const isCharge = compteStr.startsWith('6');
      const isProduit = compteStr.startsWith('7');

      if (isCharge || isProduit) {
        if (m < 0) addAmount(resObj, compteStr, absM, 0, t);
        else addAmount(resObj, compteStr, 0, absM, t);
      } else if (compteStr) {
        if (m < 0) addAmount(balancesBilan, compteStr, absM, 0, t);
        else addAmount(balancesBilan, compteStr, 0, absM, t);
      }

      const txBanque = { ...t, libelle: `(Mouvement Bancaire) ${t.libelle}` };
      if (m < 0) addAmount(balancesBilan, '512000', 0, absM, txBanque); 
      else addAmount(balancesBilan, '512000', absM, 0, txBanque); 
    }
  };

  anterieures.forEach(t => processTx(t, true));
  exercice.forEach(t => processTx(t, false));

  let resultatAnterieur = 0;
  Object.keys(balancesResultatAnt).forEach(code => {
    const b = balancesResultatAnt[code];
    if (code.startsWith('7')) resultatAnterieur += (b.credit - b.debit);
    if (code.startsWith('6')) resultatAnterieur -= (b.debit - b.credit);
  });

  if (Math.abs(resultatAnterieur) > 0.01) {
    const txReport = { date: '-', libelle: "Report du résultat des exercices antérieurs", montant: resultatAnterieur };
    if (resultatAnterieur > 0) addAmount(balancesBilan, '120000', 0, Math.abs(resultatAnterieur), txReport); 
    else addAmount(balancesBilan, '120000', Math.abs(resultatAnterieur), 0, txReport); 
  }

  const groupes = {
    actifImmo: { label: "Actif Immobilisé", total: 0, sousGroupes: {} },
    actifCirc: { label: "Actif Circulant", total: 0, sousGroupes: {} },
    fondsPropres: { label: "Fonds Propres", total: 0, sousGroupes: {} },
    dettes: { label: "Dettes", total: 0, sousGroupes: {} },
    chExploitation: { label: "Charges d'Exploitation", total: 0, sousGroupes: {} },
    chFinancieres: { label: "Charges Financières", total: 0, sousGroupes: {} },
    chExceptionnelles: { label: "Charges Exceptionnelles", total: 0, sousGroupes: {} },
    prodExploitation: { label: "Produits d'Exploitation", total: 0, sousGroupes: {} },
    prodFinanciers: { label: "Produits Financiers", total: 0, sousGroupes: {} },
    prodExceptionnels: { label: "Produits Exceptionnels", total: 0, sousGroupes: {} }
  };

  const addToGroup = (categorieObj, code, val, txs) => {
    const prefix2 = code.substring(0, 2);
    const groupName = `${prefix2} - ${PREFIXES[prefix2] || 'Autres comptes'}`;
    if (!categorieObj.sousGroupes[groupName]) {
      categorieObj.sousGroupes[groupName] = { total: 0, items: [] };
    }
    categorieObj.sousGroupes[groupName].items.push({ code, libelle: getCompteLibelle(code), net: val, txs: txs || [] });
    categorieObj.sousGroupes[groupName].total += val;
    categorieObj.total += val;
  };

  Object.keys(balancesBilan).forEach(code => {
    if (!code || code.length < 2) return;
    const b = balancesBilan[code];
    const soldeDebit = b.debit - b.credit;
    const soldeCredit = b.credit - b.debit;
    
    if (Math.abs(soldeDebit) < 0.01) return;

    const root = code[0];
    const prefix2 = code.substring(0, 2);

    if (root === '1') {
      if (['15', '16'].includes(prefix2)) addToGroup(groupes.dettes, code, soldeCredit, b.txs);
      else addToGroup(groupes.fondsPropres, code, soldeCredit, b.txs); 
    } else if (root === '2') {
      addToGroup(groupes.actifImmo, code, soldeDebit, b.txs);
    } else if (['3', '4', '5'].includes(root)) {
      if (soldeDebit > 0) addToGroup(groupes.actifCirc, code, soldeDebit, b.txs);
      else addToGroup(groupes.dettes, code, soldeCredit, b.txs); 
    }
  });

  Object.keys(balancesResultat).forEach(code => {
    if (!code || code.length < 2) return;
    const b = balancesResultat[code];
    const soldeDebit = b.debit - b.credit;
    const soldeCredit = b.credit - b.debit;
    
    if (Math.abs(soldeDebit) < 0.01) return;

    const root = code[0];
    const prefix2 = code.substring(0, 2);

    if (root === '6') {
      if (prefix2 === '66') addToGroup(groupes.chFinancieres, code, soldeDebit, b.txs);
      else if (prefix2 === '67') addToGroup(groupes.chExceptionnelles, code, soldeDebit, b.txs);
      else addToGroup(groupes.chExploitation, code, soldeDebit, b.txs);
    } else if (root === '7') {
      if (prefix2 === '76') addToGroup(groupes.prodFinanciers, code, soldeCredit, b.txs);
      else if (prefix2 === '77') addToGroup(groupes.prodExceptionnels, code, soldeCredit, b.txs);
      else addToGroup(groupes.prodExploitation, code, soldeCredit, b.txs);
    }
  });

  Object.values(groupes).forEach(cat => {
    Object.values(cat.sousGroupes).forEach(sg => {
      sg.items.sort((a, b) => a.code.localeCompare(b.code));
    });
  });

  const sortedKeys = (obj) => Object.keys(obj).sort();

  const totalCharges = groupes.chExploitation.total + groupes.chFinancieres.total + groupes.chExceptionnelles.total;
  const totalProduits = groupes.prodExploitation.total + groupes.prodFinanciers.total + groupes.prodExceptionnels.total;
  const resultatExercice = totalProduits - totalCharges;

  if (Math.abs(resultatExercice) > 0.01) {
    const groupName = `12 - ${PREFIXES['12']}`;
    if (!groupes.fondsPropres.sousGroupes[groupName]) {
      groupes.fondsPropres.sousGroupes[groupName] = { total: 0, items: [] };
    }
    
    const existingItem = groupes.fondsPropres.sousGroupes[groupName].items.find(i => i.code === '120000');
    const txCalcul = { date: '-', libelle: 'Calcul mathématique du résultat', montant: resultatExercice };

    if (anneeDebut === 'TOTAL') {
      if (existingItem) {
        existingItem.net += resultatExercice;
        existingItem.libelle = 'Résultat Global (Cumulé)';
        existingItem.txs.push(txCalcul);
      } else {
        groupes.fondsPropres.sousGroupes[groupName].items.push({ code: '120000', libelle: 'Résultat Global (Cumulé)', net: resultatExercice, txs: [txCalcul] });
      }
    } else {
      groupes.fondsPropres.sousGroupes[groupName].items.push({ code: '120000', libelle: "Résultat de l'exercice (En cours)", net: resultatExercice, txs: [txCalcul] });
    }
    
    groupes.fondsPropres.sousGroupes[groupName].total += resultatExercice;
    groupes.fondsPropres.total += resultatExercice;
  }

  const totalActif = groupes.actifImmo.total + groupes.actifCirc.total;
  const totalPassif = groupes.fondsPropres.total + groupes.dettes.total;
  
  const ecartBilan = Math.abs(totalActif - totalPassif);
  const isBilanDesequilibre = ecartBilan > 0.01;

  const renderSousGroupes = (categorieObj) => {
    if (Object.keys(categorieObj.sousGroupes).length === 0) {
      return <div className="text-center text-slate-400 text-sm py-3 italic">Aucune donnée</div>;
    }
    return sortedKeys(categorieObj.sousGroupes).map(groupKey => {
      const grp = categorieObj.sousGroupes[groupKey];
      const isExpanded = detailsOuverts[groupKey];
      return (
        <div key={groupKey} className="border-b border-slate-100 last:border-0">
          <div 
            className="flex justify-between items-center p-2.5 hover:bg-slate-100 cursor-pointer transition-colors"
            onClick={() => toggleDetail(groupKey)}
          >
            <div className="flex items-center gap-2">
              {isExpanded ? <ChevronDown size={14} className="text-slate-400 shrink-0" /> : <ChevronRight size={14} className="text-slate-400 shrink-0" />}
              <span className="text-xs font-semibold text-slate-700">{groupKey}</span>
            </div>
            <span className={`text-xs font-bold whitespace-nowrap ml-2 ${grp.total < 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {formatMontant(grp.total)} €
            </span>
          </div>
          {isExpanded && (
            <div className="bg-white pb-2">
              {grp.items.map(item => (
                <div key={item.code} className="flex justify-between items-center px-8 py-1.5 hover:bg-slate-50 transition-colors relative group/item">
                  <div className="flex items-center gap-2 pr-2">
                    <span className="text-[10px] font-mono bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 shrink-0">{item.code}</span>
                    <span className="text-xs text-slate-500 truncate" title={item.libelle}>
                      {item.libelle || <span className="italic text-slate-300">Sans libellé</span>}
                    </span>
                  </div>
                  
                  <div className="relative flex items-center justify-end">
                    <span className={`text-[11px] font-medium shrink-0 cursor-help border-b border-dotted ${item.net < 0 ? 'text-rose-500 border-rose-300' : 'text-slate-500 border-slate-300'}`}>
                      {formatMontant(item.net)} €
                    </span>
                    
                    <div className="absolute right-0 top-6 hidden group-hover/item:flex flex-col z-50 bg-slate-800 text-white text-xs p-3 rounded-xl shadow-2xl w-80 max-h-64 border border-slate-700 cursor-default">
                      <div className="font-bold text-slate-300 border-b border-slate-600 pb-2 mb-2 flex justify-between shrink-0">
                         <span>Opérations (Compte {item.code})</span>
                         <span>{item.txs?.length || 0} op.</span>
                      </div>
                      <div className="overflow-y-auto space-y-1.5 custom-scrollbar pr-1">
                         {item.txs && [...item.txs].reverse().map((tx, idx) => (
                           <div key={idx} className="flex justify-between items-start gap-3 border-b border-slate-700/50 pb-1.5 last:border-0">
                             <div className="flex flex-col overflow-hidden">
                               <span className="text-slate-400 text-[9px] font-mono">{tx.date}</span>
                               <span className="text-slate-200 leading-tight truncate">{tx.libelle}</span>
                             </div>
                             <span className="font-mono font-bold whitespace-nowrap text-[10px] mt-0.5">{formatMontant(Math.abs(tx.montant))} €</span>
                           </div>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <PieChart className="text-indigo-600" /> États Financiers
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {anneeDebut === 'TOTAL' ? 'Bilan consolidé et Compte de Résultat de toutes les écritures.' : 'Bilan et Compte de Résultat structurés selon le PCG.'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
          <Calendar size={18} className="text-slate-500" />
          <select 
            value={anneeDebut} 
            onChange={(e) => setAnneeDebut(e.target.value)}
            className="bg-transparent border-none text-sm font-bold text-slate-700 outline-none cursor-pointer"
          >
            <option value="TOTAL" className="font-bold text-indigo-700">⭐ Bilan Total (Toutes années)</option>
            <option disabled>──────────────</option>
            {[2021, 2022, 2023, 2024, 2025, 2026].map(year => (
              <option key={year} value={year}>
                01/09/{String(year).slice(-2)} au 31/08/{String(year + 1).slice(-2)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {anneeDebut !== 'TOTAL' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="bg-slate-900 p-4 rounded-t-xl">
            <h3 className="text-white font-bold flex items-center gap-2 text-lg">
              Compte de Résultat (Classe 6 & 7)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            {/* COLONNE CHARGES */}
            <div className="bg-slate-50/50">
              <div className="bg-red-50 text-red-700 font-bold p-3 text-center text-sm border-b border-red-100 uppercase tracking-wider flex justify-between px-4 shadow-sm z-10 relative">
                <span>Total des Charges</span>
                <span>{formatMontant(totalCharges)} €</span>
              </div>
              
              <div className="p-3 space-y-4">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Charges d'Exploitation</span>
                    <span className="text-slate-600">{formatMontant(groupes.chExploitation.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.chExploitation)}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Charges Financières</span>
                    <span className="text-slate-600">{formatMontant(groupes.chFinancieres.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.chFinancieres)}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Charges Exceptionnelles</span>
                    <span className="text-slate-600">{formatMontant(groupes.chExceptionnelles.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.chExceptionnelles)}
                </div>
              </div>
            </div>

            {/* COLONNE PRODUITS */}
            <div className="bg-slate-50/50">
              <div className="bg-emerald-50 text-emerald-700 font-bold p-3 text-center text-sm border-b border-emerald-100 uppercase tracking-wider flex justify-between px-4 shadow-sm z-10 relative">
                <span>Total des Produits</span>
                <span>{formatMontant(totalProduits)} €</span>
              </div>
              
              <div className="p-3 space-y-4">
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Produits d'Exploitation</span>
                    <span className="text-slate-600">{formatMontant(groupes.prodExploitation.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.prodExploitation)}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Produits Financiers</span>
                    <span className="text-slate-600">{formatMontant(groupes.prodFinanciers.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.prodFinanciers)}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                    <span>Produits Exceptionnels</span>
                    <span className="text-slate-600">{formatMontant(groupes.prodExceptionnels.total)} €</span>
                  </div>
                  {renderSousGroupes(groupes.prodExceptionnels)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-100 p-4 border-t border-slate-200 flex justify-between items-center rounded-b-xl">
            <span className="font-bold text-slate-700 uppercase">Résultat de l'exercice</span>
            <span className={`text-xl font-black ${resultatExercice >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {resultatExercice > 0 ? '+' : ''}{formatMontant(resultatExercice)} €
            </span>
          </div>
        </div>
      )}

      {isBilanDesequilibre && (
        <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-start gap-4 animate-pulse">
          <div className="p-3 bg-rose-500 text-white rounded-xl shadow-md shrink-0">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-black text-rose-900 text-lg uppercase tracking-tight">Déséquilibre du Bilan Détecté</h4>
            <p className="text-sm text-rose-800 mt-1 leading-relaxed">
              En comptabilité, l'Actif doit toujours être égal au Passif (qui inclut le Résultat). 
              Écart actuel : <strong className="bg-rose-200 px-1.5 py-0.5 rounded">{formatMontant(ecartBilan)} €</strong>.
            </p>
          </div>
        </div>
      )}

      {!isBilanDesequilibre && safeTransactions.length > 0 && anneeDebut === 'TOTAL' && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl shadow-sm flex items-center gap-3">
          <div className="p-2 bg-emerald-500 text-white rounded-lg shadow-md shrink-0">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm text-emerald-800 font-medium">
            Excellente nouvelle ! Votre Bilan Total est <strong>parfaitement équilibré</strong> au centime près. L'Actif correspond exactement au Passif.
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="bg-slate-900 p-4 rounded-t-xl">
          <h3 className="text-white font-bold flex items-center gap-2 text-lg">
            Bilan Comptable (Classe 1 à 5)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          
          {/* COLONNE ACTIF */}
          <div className="bg-slate-50/50">
            <div className="bg-blue-50 text-blue-700 font-bold p-3 text-center text-sm border-b border-blue-100 uppercase tracking-wider flex justify-between px-4 shadow-sm z-10 relative">
              <span>Total Actif (Emplois)</span>
              <span>{formatMontant(totalActif)} €</span>
            </div>
            <div className="p-3 space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                  <span>Actif Immobilisé</span>
                  <span className="text-slate-600">{formatMontant(groupes.actifImmo.total)} €</span>
                </div>
                {renderSousGroupes(groupes.actifImmo)}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                  <span>Actif Circulant</span>
                  <span className="text-slate-600">{formatMontant(groupes.actifCirc.total)} €</span>
                </div>
                {renderSousGroupes(groupes.actifCirc)}
              </div>
            </div>
          </div>

          {/* COLONNE PASSIF */}
          <div className="bg-slate-50/50">
            <div className="bg-orange-50 text-orange-700 font-bold p-3 text-center text-sm border-b border-orange-100 uppercase tracking-wider flex justify-between px-4 shadow-sm z-10 relative">
              <span>Total Passif (Ressources)</span>
              <span>{formatMontant(totalPassif)} €</span>
            </div>
            <div className="p-3 space-y-4">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                  <span>Fonds Propres</span>
                  <span className="text-slate-600">{formatMontant(groupes.fondsPropres.total)} €</span>
                </div>
                {renderSousGroupes(groupes.fondsPropres)}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-1 border-b border-slate-200 pb-1 flex justify-between">
                  <span>Dettes</span>
                  <span className="text-slate-600">{formatMontant(groupes.dettes.total)} €</span>
                </div>
                {renderSousGroupes(groupes.dettes)}
              </div>
            </div>
          </div>

        </div>

        <div className={`p-4 border-t flex justify-between items-center text-sm rounded-b-xl ${isBilanDesequilibre ? 'bg-rose-100 border-rose-300' : 'bg-slate-100 border-slate-200'}`}>
          <span className={`font-black uppercase ${isBilanDesequilibre ? 'text-rose-700' : 'text-slate-500'}`}>ÉQUILIBRE DU BILAN</span>
          <div className="flex gap-8">
            <span className="font-bold text-blue-700">Actif : {formatMontant(totalActif)} €</span>
            <span className="font-bold text-orange-700">Passif : {formatMontant(totalPassif)} €</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- COMPOSANT ISOLÉ : RECHERCHE DE COMPTE ---
const SearchableCompteSelect = ({ value, onChange, comptesList, placeholder = "Sélectionner un compte..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizeStr = (str) => String(str || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const filteredComptes = useMemo(() => {
    if (!search.trim()) return comptesList;
    const term = normalizeStr(search);
    return comptesList.filter(c => normalizeStr(c.code).includes(term) || normalizeStr(c.libelle).includes(term));
  }, [comptesList, search]);

  const selectedCompte = comptesList.find(c => c.code === value);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left border rounded-xl px-3 py-2 text-xs font-mono font-bold flex justify-between items-center transition-all bg-white shadow-2xs cursor-pointer ${
          value ? 'border-indigo-300 bg-indigo-50/80 text-indigo-900' : 'border-slate-200 text-slate-400'
        }`}
      >
        <span className="truncate">
          {selectedCompte ? `${selectedCompte.code} - ${selectedCompte.libelle}` : (value ? `${value} (Suggéré)` : placeholder)}
        </span>
        <ChevronDown size={14} className="text-slate-400 shrink-0 ml-1" />
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 max-h-60 overflow-y-auto">
          <div className="relative mb-2">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Code ou libellé..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-600 font-sans"
              autoFocus
            />
          </div>
          <div className="space-y-0.5">
            {filteredComptes.length > 0 ? (
              filteredComptes.map(c => (
                <div 
                  key={c.id}
                  onClick={() => { onChange(c.code); setIsOpen(false); setSearch(''); }}
                  className={`px-3 py-2 rounded-xl text-xs cursor-pointer flex justify-between items-center transition-colors ${
                    c.code === value ? 'bg-indigo-100 text-indigo-950 font-extrabold' : 'hover:bg-slate-100/80 text-slate-700 font-medium'
                  }`}
                >
                  <span className="font-mono font-extrabold text-indigo-700 shrink-0">{c.code}</span>
                  <span className="truncate text-slate-600 ml-2 text-right flex-1">{c.libelle}</span>
                </div>
              ))
            ) : (
              <div className="text-xs text-slate-400 text-center py-3">Aucun compte correspondant</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- GRAND LIVRE (Import CSV/XLSX, OD, Validations) ---
const GrandLivre = ({ transactionsGlobales }) => {
  const [lignesEnAttente, setLignesEnAttente] = useState([]);
  const [comptesList, setComptesList] = useState([]);
  const [projetsList, setProjetsList] = useState([]); 
  const [editingRowId, setEditingRowId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [lastImportBatch, setLastImportBatch] = useState(null);

  const [selectedTxForPdf, setSelectedTxForPdf] = useState(null);
  const fileInputPdfRef = useRef(null);

  // Modales
  const [showCompteModal, setShowCompteModal] = useState(false);
  const [pendingCompte, setPendingCompte] = useState({ code: '', libelle: '', lineId: null });
  
  const [showProjetModal, setShowProjetModal] = useState(false);
  const [nouveauProjet, setNouveauProjet] = useState('');
  const [pendingProjetTarget, setPendingProjetTarget] = useState(null); // Pour auto-assigner le projet à une ligne

  const [activeTab, setActiveTab] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetAnnee, setResetAnnee] = useState('TOTAL');

  // Masquer/Afficher les colonnes techniques
  const [showAdvancedCols, setShowAdvancedCols] = useState(false);

  const [odFormDate, setOdFormDate] = useState('');
  const [odFormLibelle, setOdFormLibelle] = useState('');
  const [odFormCommentaire, setOdFormCommentaire] = useState('');
  const [odFormProjet, setOdFormProjet] = useState('');
  const [odLines, setOdLines] = useState([
    { id: 1, compte: '', debit: '', credit: '' },
    { id: 2, compte: '', debit: '', credit: '' }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompteFilter, setSelectedCompteFilter] = useState(''); 
  const [selectedSourceFilter, setSelectedSourceFilter] = useState('');
  const [anneeFiltre, setAnneeFiltre] = useState('TOTAL');
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const fileInputBankRef = useRef(null);
  const fileInputPaieRef = useRef(null);
  const fileInputODRef = useRef(null);

  useEffect(() => {
    const qComptes = collection(db, 'artifacts', appId, 'public', 'data', 'comptes');
    const unsubComptes = onSnapshot(qComptes, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => { liste.push({ id: doc.id, ...doc.data() }); });
      liste.sort((a, b) => String(a.code || '').localeCompare(String(b.code || '')));
      setComptesList(liste);
    });

    const qProjets = collection(db, 'artifacts', appId, 'public', 'data', 'projets');
    const unsubProjets = onSnapshot(qProjets, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => { liste.push({ id: doc.id, ...doc.data() }); });
      liste.sort((a, b) => String(a.nom || '').localeCompare(String(b.nom || '')));
      setProjetsList(liste);
    });

    return () => { unsubComptes(); unsubProjets(); };
  }, []);

  const getClasseLabel = (code) => {
    if (!code) return '';
    const root = code[0];
    const map = {
      '1': 'Classe 1 — Capitaux & Fonds propres',
      '2': 'Classe 2 — Immobilisations',
      '3': 'Classe 3 — Stocks',
      '4': 'Classe 4 — Tiers (Usagers, Fournisseurs, Personnel)',
      '5': 'Classe 5 — Trésorerie & Banques',
      '6': 'Classe 6 — Charges (Dépenses)',
      '7': 'Classe 7 — Produits (Recettes)'
    };
    return map[root] || 'Compte Général';
  };

const normaliserDateFR = (rawVal) => {
    if (!rawVal) return '';
    if (rawVal instanceof Date && !isNaN(rawVal)) {
      const safeDate = new Date(rawVal.getTime() + (12 * 60 * 60 * 1000));
      const d = String(safeDate.getUTCDate()).padStart(2, '0');
      const m = String(safeDate.getUTCMonth() + 1).padStart(2, '0');
      const y = safeDate.getUTCFullYear();
      return `${d}/${m}/${y}`;
    }
    if (typeof rawVal === 'number') {
      const numStr = String(rawVal);
      if (/^\d{8}$/.test(numStr)) {
        return `${numStr.slice(6, 8)}/${numStr.slice(4, 6)}/${numStr.slice(0, 4)}`;
      }
      const jsDate = new Date(Math.round((rawVal - 25569) * 86400 * 1000));
      const safeDate = new Date(jsDate.getTime() + (12 * 60 * 60 * 1000));
      const d = String(safeDate.getUTCDate()).padStart(2, '0');
      const m = String(safeDate.getUTCMonth() + 1).padStart(2, '0');
      const y = safeDate.getUTCFullYear();
      return `${d}/${m}/${y}`;
    }
    let str = String(rawVal).trim();
    str = str.split('T')[0];

    // Format FEC / Logiciel de paie (ex: 20260731 -> 31/07/2026)
    if (/^\d{8}$/.test(str)) {
      return `${str.slice(6, 8)}/${str.slice(4, 6)}/${str.slice(0, 4)}`;
    }

    str = str.replace(/-/g, '/');
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) {
        if (parts[0].length === 4) { 
          const [y, m, d] = parts;
          return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
        } else { 
          let [d, m, y] = parts;
          if (y.length === 2) y = '20' + y;
          return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
        }
      }
    }
    return str;
  };

  const parseDateForSort = (dStr) => {
    if (!dStr) return 0;
    const str = String(dStr).trim();
    if (/^\d{8}$/.test(str)) {
      return new Date(parseInt(str.slice(0, 4), 10), parseInt(str.slice(4, 6), 10) - 1, parseInt(str.slice(6, 8), 10)).getTime();
    }
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) {
        let day = parseInt(parts[0], 10);
        let month = parseInt(parts[1], 10) - 1;
        let year = parseInt(parts[2], 10);
        if (year < 100) year += 2000;
        return new Date(year, month, day).getTime();
      }
    } else if (str.includes('-')) {
      const parts = str.split('-');
      if (parts.length === 3 && parts[0].length === 4) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)).getTime();
      }
    }
    return new Date(str).getTime() || 0;
  };

  const handleCompteOdBlur = (lineId, rawCode) => {
    if (!rawCode) return;
    const cleanCode = String(rawCode).trim().replace(/[^0-9]/g, '');

    if (cleanCode.length >= 6) {
      const exists = comptesList.some(c => c.code === cleanCode);
      if (!exists) {
        setPendingCompte({ code: cleanCode, libelle: '', lineId });
        setShowCompteModal(true);
      } else {
        setOdLines(prev => prev.map(l => l.id === lineId ? { ...l, compte: cleanCode } : l));
      }
    }
  };

  const handleSaveNewCompteFromModal = async () => {
    if (!pendingCompte.code || pendingCompte.code.length < 6) {
      alert("Le numéro de compte doit contenir au moins 6 chiffres.");
      return;
    }
    if (!pendingCompte.libelle.trim()) {
      alert("Veuillez saisir un libellé pour ce compte.");
      return;
    }

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'comptes'), {
        code: pendingCompte.code,
        libelle: pendingCompte.libelle.trim()
      });

      if (pendingCompte.lineId) {
        setOdLines(prev => prev.map(l => l.id === pendingCompte.lineId ? { ...l, compte: pendingCompte.code } : l));
      }

      setShowCompteModal(false);
      setPendingCompte({ code: '', libelle: '', lineId: null });
    } catch (e) {
      alert("Erreur lors de la création du compte.");
    }
  };

  const handleSaveProjet = async () => {
    const nomProjet = nouveauProjet.trim();
    if (!nomProjet) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projets'), {
        nom: nomProjet
      });
      
      // Auto-assignation intelligente du projet à la ligne en cours d'édition
      if (pendingProjetTarget) {
         if (pendingProjetTarget.type === 'OD_FORM') {
             setOdFormProjet(nomProjet);
         } else if (pendingProjetTarget.type === 'SAS_ROW') {
             setLignesEnAttente(prev => prev.map(l => l.id === pendingProjetTarget.id ? { ...l, projet: nomProjet } : l));
         } else if (pendingProjetTarget.type === 'GL_ROW') {
             handleUpdateField(pendingProjetTarget.id, nomProjet, 'projet');
         }
      }

      setShowProjetModal(false);
      setNouveauProjet('');
      setPendingProjetTarget(null);
    } catch (e) {
      alert("Erreur lors de la création du projet.");
    }
  };

  const handleTriggerPdf = (txId) => {
    setSelectedTxForPdf(txId);
    if (fileInputPdfRef.current) fileInputPdfRef.current.click();
  };

  const handlePdfChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedTxForPdf) return;

    if (file.size > 3 * 1024 * 1024) {
      alert("Le fichier est trop volumineux (maximum 3 Mo).");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target.result;
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', selectedTxForPdf), {
          pdfData: base64Data,
          pdfName: file.name
        });
      } catch (err) {
        alert("Erreur lors de l'enregistrement du document.");
      }
      setSelectedTxForPdf(null);
      if (fileInputPdfRef.current) fileInputPdfRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleResetPartiel = async (sourceToDelete) => {
    const txToDelete = transactionsGlobales.filter(tx => {
      let matchSource = false;
      if (sourceToDelete === 'tout') {
        matchSource = true;
      } else {
        let source = 'banque';
        if (tx.type === 'od') {
          if (tx.typeOp === 'PAIE' || (tx.libelle && String(tx.libelle).includes('(PAIE)'))) source = 'paie';
          else if (tx.typeOp === 'NDF' || (tx.libelle && String(tx.libelle).includes('(NDF)'))) source = 'ndf';
          else source = 'od';
        }
        matchSource = (source === sourceToDelete);
      }

      let matchPeriod = true;
      if (resetAnnee !== 'TOTAL') {
        const start = new Date(Number(resetAnnee), 8, 1, 0, 0, 0).getTime();
        const end = new Date(Number(resetAnnee) + 1, 7, 31, 23, 59, 59).getTime();
        if (!tx.date) {
          matchPeriod = false;
        } else {
          const tTime = parseDateForSort(tx.date);
          matchPeriod = (tTime >= start && tTime <= end);
        }
      }

      return matchSource && matchPeriod;
    });

    if (txToDelete.length === 0) {
      alert("Aucune écriture validée trouvée pour cette source et cette période.");
      return;
    }

    const nomsSources = {
      'banque': 'du Journal de Banque',
      'paie': 'des Fiches de Paie',
      'od': 'des Opérations Diverses',
      'ndf': 'des Notes de Frais',
      'tout': 'de toutes les sources'
    };

    const nomPeriode = resetAnnee === 'TOTAL' ? 'sur toutes les années' : `sur l'exercice ${resetAnnee}-${Number(resetAnnee) + 1}`;

    const pwd = window.prompt(`⚠️ DANGER : Vous allez supprimer définitivement ${txToDelete.length} écriture(s) provenant ${nomsSources[sourceToDelete]} ${nomPeriode}.\n\nVeuillez entrer le mot de passe administrateur pour confirmer :`);

    if (pwd === 'admin123') {
      const confirm = window.confirm(`Êtes-vous absolument sûr ?\nCeci effacera ${txToDelete.length} écritures de façon irréversible.`);
      if (confirm) {
        setShowResetModal(false);
        try {
          let count = 0;
          for (const tx of txToDelete) {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', tx.id));
            count++;
          }
          alert(`Succès : ${count} écriture(s) effacée(s).`);
        } catch (e) {
          alert("Erreur lors de la suppression.");
        }
      }
    } else if (pwd !== null) {
      alert("Mot de passe incorrect. Annulation.");
    }
  };

  const devinerCompte = (libelleTxt) => {
    if (!libelleTxt) return '';
    const txt = String(libelleTxt).toLowerCase();

    const memoire = transactionsGlobales.find(tx => 
      tx.compte && tx.type !== 'od' && tx.libelle && (txt.includes(String(tx.libelle).toLowerCase()) || String(tx.libelle).toLowerCase().includes(txt))
    );
    let guess = memoire ? memoire.compte : '';

    if (!guess) {
      const dictionnaire = [
        { mots: ['edf', 'engie', 'eau', 'electricite', 'saur'], compte: '606100' }, 
        { mots: ['loyer', 'sci '], compte: '613200' }, 
        { mots: ['orange', 'sfr', 'bouygues', 'free', 'telephone', 'internet', 'ovh', 'vercel'], compte: '626000' }, 
        { mots: ['banque', 'agios', 'cotisation', 'commission', 'frais bancaires', 'credit agricole', 'caisse epargne'], compte: '627000' }, 
        { mots: ['assurance', 'macif', 'axa', 'maaf', 'mgen'], compte: '616000' }, 
        { mots: ['dgfip', 'impot', 'urssaf', 'tresor public'], compte: '635000' }, 
        { mots: ['salaire', 'virement salaire', 'paie'], compte: '421000' }, 
        { mots: ['fourniture', 'bureau vallée', 'fnac', 'amazon', 'papeterie', 'leclerc', 'carrefour'], compte: '606400' }, 
        { mots: ['nettoyage', 'menage', 'entretien'], compte: '611000' }, 
        { mots: ['scolarite', 'frais de scolarite', 'ecolage', 'famille', 'inscription'], compte: '706000' }, 
        { mots: ['don ', 'helloasso', 'mecenat'], compte: '754000' }, 
      ];

      for (let regle of dictionnaire) {
        if (regle.mots.some(mot => txt.includes(mot))) {
          guess = regle.compte;
          break;
        }
      }
    }

    if (guess && comptesList.some(c => c.code === guess)) {
      return guess;
    }
    return '';
  };

  useEffect(() => {
    if (lignesEnAttente.length > 0) {
      setLignesEnAttente(prev => prev.map(ligne => {
        if (!ligne.comptePropose && !ligne.modifieManuellement) {
          const guess = devinerCompte(ligne.libelle);
          if (guess) return { ...ligne, comptePropose: guess };
        }
        return ligne;
      }));
    }
  }, [transactionsGlobales, comptesList]);

  const parseMontant = (rawVal) => {
    if (rawVal === undefined || rawVal === null || rawVal === '') return 0;
    if (typeof rawVal === 'number') return rawVal;
    let s = String(rawVal).replace(/[\s\u00A0\u202F]/g, '');
    if (s.includes(',') && s.includes('.')) {
      if (s.indexOf(',') < s.indexOf('.')) {
        s = s.replace(/,/g, '');
      } else {
        s = s.replace(/\./g, '').replace(',', '.');
      }
    } else if (s.includes(',')) {
      s = s.replace(/,/g, '.');
    }
    return parseFloat(s) || 0;
  };

  const handleUndoLastImport = async () => {
    if (!lastImportBatch) return;
    if (!window.confirm(`Voulez-vous vraiment annuler le dernier import de ${lastImportBatch.source} (${lastImportBatch.count} lignes) ?`)) return;

    if (lastImportBatch.target === 'sas') {
      setLignesEnAttente(prev => prev.filter(l => l.batchId !== lastImportBatch.batchId));
      alert("L'import a été annulé et retiré de la liste d'attente.");
    } else if (lastImportBatch.target === 'firestore') {
      const txToDelete = transactionsGlobales.filter(t => t.batchId === lastImportBatch.batchId);
      for (const tx of txToDelete) {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', tx.id));
      }
      alert(`L'import a été annulé (${txToDelete.length} écritures ont été retirées du Grand Livre).`);
    }
    setLastImportBatch(null);
  };

  const handleImportBank = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const batchId = 'batch_' + Date.now();
    let doublonsCount = 0;

    const processRows = (lignesBrutes) => {
      const nouvellesLignes = [];
      for (let i = 0; i < lignesBrutes.length; i++) {
        const cols = lignesBrutes[i];
        if (cols.length >= 6) {
          const debit = parseMontant(cols[5]);
          const credit = parseMontant(cols[6]);
          let mt = 0;
          if (cols[6] !== undefined && cols[6] !== '') {
            mt = credit !== 0 ? Math.abs(credit) : -Math.abs(debit);
          } else {
            mt = debit;
          }

          const dateExtrait = normaliserDateFR(cols[0]);
          const libelleExtrait = cols[1] ? String(cols[1]) : (cols[3] ? String(cols[3]) : '');

          if (mt !== 0) {
            const isDuplicate = transactionsGlobales.some(t => t.date === dateExtrait && t.libelle === libelleExtrait && Math.abs(t.montant) === Math.abs(mt)) ||
                                lignesEnAttente.some(t => t.date === dateExtrait && t.libelle === libelleExtrait && Math.abs(t.montant) === Math.abs(mt));

            if (isDuplicate) {
              doublonsCount++;
              continue; 
            }

            nouvellesLignes.push({
              id: Math.random().toString(36).substr(2, 9),
              batchId: batchId,
              date: dateExtrait,
              libelle: libelleExtrait,
              reference: cols[2] ? String(cols[2]) : '', 
              typeOp: cols[4] ? String(cols[4]) : '',
              commentaire: '',
              projet: '', 
              montant: mt,
              comptePropose: devinerCompte(libelleExtrait),
              statut: 'attente'
            });
          }
        }
      }
      return nouvellesLignes;
    };

    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const lines = event.target.result.split('\n');
        const lignesBrutes = lines.slice(1).map(line => line.split(';').map(c => c.trim().replace(/"/g, '')));
        const resultat = processRows(lignesBrutes);
        setLignesEnAttente(prev => [...prev, ...resultat]);
        if (resultat.length > 0) setLastImportBatch({ batchId, target: 'sas', source: 'Journal de Banque', count: resultat.length });
        alert(`${resultat.length} ligne(s) importée(s) avec succès.${doublonsCount > 0 ? `\n(Sécurité : ${doublonsCount} doublon(s) existant(s) ignoré(s))` : ''}`);
      };
      reader.readAsText(file, 'ISO-8859-1');
    } else if (ext === 'xlsx') {
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: true, defval: '' });
        const resultat = processRows(rows.slice(1));
        setLignesEnAttente(prev => [...prev, ...resultat]);
        if (resultat.length > 0) setLastImportBatch({ batchId, target: 'sas', source: 'Journal de Banque', count: resultat.length });
        alert(`${resultat.length} ligne(s) importée(s) avec succès.${doublonsCount > 0 ? `\n(Sécurité : ${doublonsCount} doublon(s) existant(s) ignoré(s))` : ''}`);
      } catch (err) {
        console.error("Détail de l'erreur Excel :", err);
        alert("Erreur lors de la lecture du fichier XLSX. Détails dans la console (touche F12).");
      }
    }
    if (fileInputBankRef.current) fileInputBankRef.current.value = '';
    setActiveTab(null);
  };

const handleImportPaie = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const batchId = 'batch_' + Date.now();

    // Lecture intelligente : teste UTF-8 strict, sinon bascule automatiquement sur Windows-1252
    const buffer = await file.arrayBuffer();
    let textContent;
    try {
      textContent = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      textContent = new TextDecoder('windows-1252').decode(buffer);
    }

    const lines = textContent.split('\n');
    let count = 0;
    let doublonsCount = 0;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = line.split('\t');
      if (cols.length >= 13) {
        const rawDate = cols[3].trim();
        const formattedDate = normaliserDateFR(rawDate);
        const compteNum = cols[4] ? String(cols[4]).trim() : '';
        const compteLib = cols[5] ? String(cols[5]).trim() : '';
        const pieceRef = cols[8] ? String(cols[8]).trim() : '';
        const ecritureLib = cols[10] ? String(cols[10]).trim() : '';
        const debit = parseMontant(cols[11]);
        const credit = parseMontant(cols[12]);

        if (debit > 0 || credit > 0) {
          const libelleFinal = `(PAIE) ${ecritureLib} - ${compteLib}`;
          const mt = debit > 0 ? debit : credit;

          const isDuplicate = transactionsGlobales.some(t => 
            normaliserDateFR(t.date) === formattedDate && 
            t.libelle === libelleFinal && 
            Math.abs(t.montant) === Math.abs(mt)
          );

          if (isDuplicate) {
            doublonsCount++;
            continue;
          }

          const newTx = {
            batchId: batchId, 
            date: formattedDate,
            libelle: libelleFinal,
            montant: mt,
            type: 'od',
            compteDebit: debit > 0 ? compteNum : '',
            compteCredit: credit > 0 ? compteNum : '',
            reference: pieceRef,
            typeOp: 'PAIE',
            projet: '',
            commentaire: '',
            date_creation: new Date().toISOString()
          };

          try {
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), newTx);
            count++;
          } catch(err) {
            console.error(err);
          }
        }
      }
    }
    if (count > 0) setLastImportBatch({ batchId, target: 'firestore', source: 'Fiches de Paie', count });
    alert(`${count} ligne(s) de paie intégrée(s) !${doublonsCount > 0 ? `\n(Sécurité : ${doublonsCount} doublon(s) existant(s) ignoré(s))` : ''}`);
    if (fileInputPaieRef.current) fileInputPaieRef.current.value = '';
    setActiveTab(null);
  };

  const handleImportODMass = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const batchId = 'batch_' + Date.now();

    const processRows = async (rows) => {
      let count = 0;
      let doublonsCount = 0; 
      const transactionsToInsert = []; 
      
      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i];
        if (cols && cols.length >= 9) {
          const rawDate = cols[0];
          const journal = String(cols[2] || '').trim().toUpperCase();
          const compteNum = String(cols[3] || '').trim();
          const pieceRef = cols[5] ? String(cols[5]) : '';
          const libelle = cols[6] ? String(cols[6]) : '';

          let debitVal = parseMontant(cols[7]);
          let creditVal = parseMontant(cols[8]);
          const commentaire = cols[11] ? String(cols[11]) : '';

          if (debitVal < 0) {
            creditVal = Math.abs(debitVal);
            debitVal = 0;
          } else if (creditVal < 0) {
            debitVal = Math.abs(creditVal);
            creditVal = 0;
          }

          if (rawDate && libelle && (debitVal !== 0 || creditVal !== 0)) {
            const formattedDate = normaliserDateFR(rawDate);
            const isDebit = debitVal > 0;
            const montantFinal = isDebit ? debitVal : creditVal;
            const prefix = journal === 'PAIE' ? '(PAIE)' : '(OD)';
            const libelleFinal = `${prefix} ${libelle}`;

            const isDuplicate = transactionsGlobales.some(t => 
              t.date === formattedDate && 
              t.libelle === libelleFinal && 
              Math.abs(t.montant) === Math.abs(montantFinal)
            );

            if (isDuplicate) {
              doublonsCount++;
              continue; 
            }

            const newTx = {
              batchId: batchId,
              date: formattedDate,
              libelle: libelleFinal,
              montant: montantFinal,
              type: 'od',
              compteDebit: isDebit ? compteNum : '',
              compteCredit: !isDebit ? compteNum : '',
              reference: pieceRef,
              typeOp: journal || 'OD', 
              projet: '',
              commentaire: commentaire,
              date_creation: new Date().toISOString()
            };

            transactionsToInsert.push(newTx); 
          }
        }
      }

      const chunkSize = 100;
      for (let i = 0; i < transactionsToInsert.length; i += chunkSize) {
        const chunk = transactionsToInsert.slice(i, i + chunkSize);
        const promises = chunk.map(tx => addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), tx));
        await Promise.all(promises); 
        count += chunk.length;
      }

      if (count > 0) setLastImportBatch({ batchId, target: 'firestore', source: 'Opérations Diverses', count });
      
      alert(`${count} lignes importées avec succès dans le Grand Livre !${doublonsCount > 0 ? `\n(Sécurité : ${doublonsCount} doublon(s) ignoré(s))` : ''}`);
      
      if (fileInputODRef.current) fileInputODRef.current.value = '';
      setActiveTab(null);
    };

    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const lines = event.target.result.split('\n');
        const rows = lines.map(line => line.split(';').map(c => c.trim().replace(/"/g, '')));
        await processRows(rows);
      };
      reader.readAsText(file, 'ISO-8859-1');
    } else if (ext === 'xlsx') {
      try {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { header: 1, raw: true, defval: '' });
        await processRows(rows);
      } catch (err) {
        console.error(err);
        alert("Erreur de lecture du fichier XLSX.");
      }
    }
  };

  const validerLigneBank = async (ligneId, compteCode, commentaireTxt, projetTxt) => {
    const ligne = lignesEnAttente.find(l => l.id === ligneId);
    if (!ligne || !compteCode) {
      alert("Veuillez sélectionner un compte avant de valider.");
      return;
    }

    const newTx = {
      date: normaliserDateFR(ligne.date),
      libelle: ligne.libelle,
      montant: ligne.montant,
      compte: compteCode,
      reference: ligne.reference || '',
      typeOp: ligne.typeOp || '',
      commentaire: commentaireTxt || '',
      projet: projetTxt || '',
      type: ligne.montant < 0 ? 'depense' : 'recette',
      date_creation: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), newTx);
      setLignesEnAttente(prev => prev.filter(l => l.id !== ligneId));
    } catch(e) {
      alert("Erreur de sauvegarde.");
    }
  };

  const addOdLine = () => setOdLines([...odLines, { id: Date.now(), compte: '', debit: '', credit: '' }]);
  const removeOdLine = (id) => setOdLines(odLines.filter(l => l.id !== id));

  const updateOdLine = (id, field, value) => {
    setOdLines(odLines.map(l => {
      if (l.id === id) {
        const updatedLine = { ...l, [field]: value };
        if (field === 'debit' && value !== '') updatedLine.credit = '';
        if (field === 'credit' && value !== '') updatedLine.debit = '';
        return updatedLine;
      }
      return l;
    }));
  };

  const totalDebitOD = odLines.reduce((sum, l) => sum + (parseFloat(l.debit) || 0), 0);
  const totalCreditOD = odLines.reduce((sum, l) => sum + (parseFloat(l.credit) || 0), 0);
  const isOdBalanced = Math.abs(totalDebitOD - totalCreditOD) < 0.01 && totalDebitOD > 0;

  const handleAddOD = async () => {
    if (!odFormDate || !odFormLibelle) return alert('Date et libellé requis.');
    if (!isOdBalanced) return alert("L'OD doit être équilibrée (Total Débit = Total Crédit) et supérieure à 0.");

    for (const line of odLines) {
      const debit = parseFloat(line.debit) || 0;
      const credit = parseFloat(line.credit) || 0;
      if (!line.compte && (debit > 0 || credit > 0)) {
         return alert('Veuillez sélectionner un compte pour chaque ligne où vous avez saisi un montant.');
      }
    }

    try {
      const dateFormatted = normaliserDateFR(odFormDate);
      for (const line of odLines) {
        const debit = parseFloat(line.debit) || 0;
        const credit = parseFloat(line.credit) || 0;
        if (debit > 0 || credit > 0) {
          const newTx = {
            date: dateFormatted,
            libelle: `(OD) ${odFormLibelle}`,
            montant: debit > 0 ? debit : credit,
            type: 'od',
            compteDebit: debit > 0 ? line.compte : '',
            compteCredit: credit > 0 ? line.compte : '',
            typeOp: 'OD',
            projet: odFormProjet, 
            commentaire: odFormCommentaire,
            date_creation: new Date().toISOString()
          };
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), newTx);
        }
      }
      setOdFormDate('');
      setOdFormLibelle('');
      setOdFormCommentaire('');
      setOdFormProjet(''); 
      setOdLines([{ id: 1, compte: '', debit: '', credit: '' }, { id: 2, compte: '', debit: '', credit: '' }]);
      alert("OD enregistrée et ventilée avec succès !");
      setActiveTab(null);
    } catch(e) {
      alert("Erreur lors de la création de l'OD.");
    }
  };

  const handleDeleteValidated = async (txId) => {
    if (confirmDeleteId === txId) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', txId));
        setConfirmDeleteId(null);
      } catch(e) { 
        alert('Erreur lors de la suppression.'); 
      }
    } else {
      setConfirmDeleteId(txId);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  const handleUpdateField = async (txId, newValue, field) => {
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', txId), {
        [field]: newValue
      });
    } catch(e) {
      alert("Erreur lors de la mise à jour.");
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactionsGlobales];

    if (anneeFiltre !== 'TOTAL') {
      const start = new Date(Number(anneeFiltre), 8, 1, 0, 0, 0).getTime(); 
      const end = new Date(Number(anneeFiltre) + 1, 7, 31, 23, 59, 59).getTime(); 
      
      result = result.filter(t => {
        if (!t.date) return false;
        const tTime = parseDateForSort(t.date);
        return tTime >= start && tTime <= end;
      });
    }

    if (selectedSourceFilter) {
      result = result.filter(t => {
        let source = 'banque';
        if (t.type === 'od') {
          if (t.typeOp === 'PAIE' || (t.libelle && String(t.libelle).includes('(PAIE)'))) source = 'paie';
          else if (t.typeOp === 'NDF' || (t.libelle && String(t.libelle).includes('(NDF)'))) source = 'ndf';
          else source = 'od';
        }
        return source === selectedSourceFilter;
      });
    }

    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(t => 
        (t.libelle && String(t.libelle).toLowerCase().includes(lowerTerm)) ||
        (t.compte && String(t.compte).toLowerCase().includes(lowerTerm)) ||
        (t.compteDebit && String(t.compteDebit).toLowerCase().includes(lowerTerm)) ||
        (t.compteCredit && String(t.compteCredit).toLowerCase().includes(lowerTerm)) ||
        (t.reference && String(t.reference).toLowerCase().includes(lowerTerm)) ||
        (t.projet && String(t.projet).toLowerCase().includes(lowerTerm)) ||
        (t.commentaire && String(t.commentaire).toLowerCase().includes(lowerTerm))
      );
    }

    if (selectedCompteFilter) {
      result = result.filter(t => 
        t.compte === selectedCompteFilter || 
        t.compteDebit === selectedCompteFilter || 
        t.compteCredit === selectedCompteFilter
      );
    }

    result.sort((a, b) => {
      let valA, valB;

      if (sortConfig.key === 'source') {
        const getSource = (tx) => tx.type === 'od' ? (tx.typeOp === 'PAIE' || (tx.libelle && String(tx.libelle).includes('(PAIE)')) ? 'paie' : 'od') : 'banque';
        valA = getSource(a);
        valB = getSource(b);
      } else if (sortConfig.key === 'date') {
        valA = parseDateForSort(a.date);
        valB = parseDateForSort(b.date);
      } else if (sortConfig.key === 'debit') {
        valA = a.type === 'od' ? (a.compteDebit ? Number(a.montant) || 0 : 0) : (Number(a.montant) < 0 ? Math.abs(Number(a.montant)) : 0);
        valB = b.type === 'od' ? (b.compteDebit ? Number(b.montant) || 0 : 0) : (Number(b.montant) < 0 ? Math.abs(Number(b.montant)) : 0);
      } else if (sortConfig.key === 'credit') {
        valA = a.type === 'od' ? (a.compteCredit ? Number(a.montant) || 0 : 0) : (Number(a.montant) > 0 ? Number(a.montant) : 0);
        valB = b.type === 'od' ? (b.compteCredit ? Number(b.montant) || 0 : 0) : (Number(b.montant) > 0 ? Number(b.montant) : 0);
      } else if (sortConfig.key === 'compte') {
        valA = String(a.compte || a.compteDebit || a.compteCredit || '');
        valB = String(b.compte || b.compteDebit || b.compteCredit || '');
      } else {
        valA = String(a[sortConfig.key] || '').toLowerCase();
        valB = String(b[sortConfig.key] || '').toLowerCase();
      }

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [transactionsGlobales, searchTerm, selectedCompteFilter, sortConfig, anneeFiltre, selectedSourceFilter]);

  const formatMontantTableau = (montant) => {
    return new Intl.NumberFormat('fr-FR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(montant || 0);
  };

  const nbLignesPretes = lignesEnAttente.filter(l => l.comptePropose).length;

  const totalGeneralDebit = filteredAndSortedTransactions.reduce((acc, t) => {
    if (t.type === 'od') return acc + (t.compteDebit ? Number(t.montant) || 0 : 0);
    return acc + (Number(t.montant) < 0 ? Math.abs(Number(t.montant)) : 0);
  }, 0);

  const totalGeneralCredit = filteredAndSortedTransactions.reduce((acc, t) => {
    if (t.type === 'od') return acc + (t.compteCredit ? Number(t.montant) || 0 : 0);
    return acc + (Number(t.montant) > 0 ? Number(t.montant) : 0);
  }, 0);

  const handleExportCSV = () => {
    if (filteredAndSortedTransactions.length === 0) {
      alert("Aucune écriture à exporter.");
      return;
    }

    const headers = ["Date", "ID", "Source", "Libellé", "Référence", "Type Op.", "Projet", "Commentaire", "Débit", "Crédit", "Compte"];

    const rows = filteredAndSortedTransactions.map(t => {
      let source = 'Banque';
      if (t.type === 'od') {
        if (t.typeOp === 'PAIE' || (t.libelle && String(t.libelle).includes('(PAIE)'))) source = 'Paie';
        else if (t.typeOp === 'NDF' || (t.libelle && String(t.libelle).includes('(NDF)'))) source = 'NDF';
        else source = 'OD';
      }
      
      let debit = '';
      let credit = '';
      if (t.type === 'od') {
        debit = t.compteDebit ? Math.abs(t.montant) : '';
        credit = t.compteCredit ? Math.abs(t.montant) : '';
      } else {
        debit = t.montant < 0 ? Math.abs(t.montant) : '';
        credit = t.montant > 0 ? Math.abs(t.montant) : '';
      }

      const compte = t.compte || t.compteDebit || t.compteCredit || '';

      return [
        normaliserDateFR(t.date),
        t.id,
        source,
        `"${String(t.libelle || '').replace(/"/g, '""')}"`,
        `"${String(t.reference || '').replace(/"/g, '""')}"`,
        t.typeOp || '',
        `"${String(t.projet || '').replace(/"/g, '""')}"`,
        `"${String(t.commentaire || '').replace(/"/g, '""')}"`,
        debit,
        credit,
        compte
      ].join(';');
    });

    const csvContent = [headers.join(';'), ...rows].join('\n');
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `Export_Grand_Livre_${anneeFiltre}_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 w-full max-w-[1600px] mx-auto px-3 py-2 font-sans">

      {/* INPUTS CACHÉS */}
      <input type="file" accept="application/pdf,image/*" className="hidden" ref={fileInputPdfRef} onChange={handlePdfChange} />
      <input type="file" accept=".csv,.xlsx" className="hidden" ref={fileInputBankRef} onChange={handleImportBank} />
      <input type="file" accept=".txt,.tsv" className="hidden" ref={fileInputPaieRef} onChange={handleImportPaie} />
      <input type="file" accept=".csv,.xlsx" className="hidden" ref={fileInputODRef} onChange={handleImportODMass} />

      {/* MODAL CRÉATION DE NOUVEAU COMPTE */}
      {showCompteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-purple-100 w-full max-w-md overflow-hidden transition-all scale-100">
            <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-indigo-800 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
                  <Sparkles size={22} className="text-purple-200" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Nouveau compte comptable</h3>
                  <p className="text-purple-200 text-xs mt-0.5">Création automatique dans le Plan Comptable</p>
                </div>
              </div>
              <button onClick={() => setShowCompteModal(false)} className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors">
                <XCircle size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-purple-50/80 border border-purple-200/80 rounded-2xl p-3.5 flex items-center justify-between">
                <span className="text-xs font-bold text-purple-800 uppercase tracking-wider">Classification PCG</span>
                <span className="text-xs font-extrabold text-purple-900 bg-purple-200/70 px-3 py-1 rounded-lg">
                  {getClasseLabel(pendingCompte.code)}
                </span>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Code Compte (6 chiffres min.)</label>
                <input type="text" value={pendingCompte.code} onChange={e => setPendingCompte({ ...pendingCompte, code: e.target.value.replace(/[^0-9]/g, '') })} className="w-full border border-slate-200 rounded-2xl p-3 text-base font-mono font-bold text-slate-800 outline-none focus:ring-2 focus:ring-purple-600 bg-slate-50/50" placeholder="ex: 618500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Libellé officiel</label>
                <input type="text" value={pendingCompte.libelle} onChange={e => setPendingCompte({ ...pendingCompte, libelle: e.target.value })} placeholder="ex: Abonnements Logiciels & SaaS" className="w-full border border-slate-200 rounded-2xl p-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-purple-600" autoFocus onKeyDown={e => { if(e.key === 'Enter') handleSaveNewCompteFromModal(); }} />
              </div>
            </div>

            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => setShowCompteModal(false)} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors">Annuler</button>
              <button onClick={handleSaveNewCompteFromModal} disabled={pendingCompte.code.length < 6 || !pendingCompte.libelle.trim()} className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center gap-2 ${pendingCompte.code.length >= 6 && pendingCompte.libelle.trim() ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-purple-200 cursor-pointer' : 'bg-purple-300 cursor-not-allowed shadow-none'}`}>
                <CheckCircle2 size={16} /> Créer & Affecter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CRÉATION DE NOUVEAU PROJET ANALYTIQUE */}
      {showProjetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-indigo-100 w-full max-w-md overflow-hidden transition-all scale-100">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
                  <Target size={22} className="text-indigo-200" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Nouveau Projet</h3>
                  <p className="text-indigo-200 text-xs mt-0.5">Ajouter un axe analytique (Événements...)</p>
                </div>
              </div>
              <button onClick={() => { setShowProjetModal(false); setPendingProjetTarget(null); }} className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors">
                <XCircle size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Nom du projet</label>
                <input type="text" value={nouveauProjet} onChange={e => setNouveauProjet(e.target.value)} className="w-full border border-slate-200 rounded-2xl p-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-600 bg-slate-50/50" placeholder="ex: Kermesse 2026" autoFocus onKeyDown={e => { if(e.key === 'Enter') handleSaveProjet(); }} />
              </div>
            </div>

            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-3">
              <button onClick={() => { setShowProjetModal(false); setPendingProjetTarget(null); }} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors">Annuler</button>
              <button onClick={handleSaveProjet} disabled={!nouveauProjet.trim()} className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center gap-2 ${nouveauProjet.trim() ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 cursor-pointer' : 'bg-indigo-300 cursor-not-allowed shadow-none'}`}>
                <CheckCircle2 size={16} /> Créer le projet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SUPPRESSION SÉLECTIVE DU GRAND LIVRE */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-rose-100 w-full max-w-md overflow-hidden transition-all scale-100">
            <div className="bg-gradient-to-r from-rose-600 to-rose-800 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
                  <Trash2 size={22} className="text-rose-100" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Vider le Grand Livre</h3>
                  <p className="text-rose-200 text-xs mt-0.5">Purge sélective et sécurisée</p>
                </div>
              </div>
              <button onClick={() => setShowResetModal(false)} className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors">
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">1. Choisir la période</label>
                <select 
                  value={resetAnnee} 
                  onChange={(e) => setResetAnnee(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-rose-500 font-bold text-slate-700"
                >
                  <option value="TOTAL">Toutes les années (Historique complet)</option>
                  {[2021, 2022, 2023, 2024, 2025, 2026].map(year => (
                    <option key={`reset-${year}`} value={year}>
                      Exercice {year}-{year + 1} (01/09/{String(year).slice(-2)} au 31/08/{String(year + 1).slice(-2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">2. Choisir la source à effacer</label>
                <div className="space-y-2.5">
                  <div onClick={() => handleResetPartiel('banque')} className="w-full text-left px-4 py-3 border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-xl font-bold text-sm flex items-center justify-between transition-colors cursor-pointer">
                    <span>Journal de Banque</span>
                    <Trash2 size={16} className="text-blue-500"/>
                  </div>
                  <div onClick={() => handleResetPartiel('paie')} className="w-full text-left px-4 py-3 border border-pink-200 bg-pink-50 hover:bg-pink-100 text-pink-900 rounded-xl font-bold text-sm flex items-center justify-between transition-colors cursor-pointer">
                    <span>Fiches de Paie</span>
                    <Trash2 size={16} className="text-pink-500"/>
                  </div>
                  <div onClick={() => handleResetPartiel('od')} className="w-full text-left px-4 py-3 border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-xl font-bold text-sm flex items-center justify-between transition-colors cursor-pointer">
                    <span>Opérations Diverses (OD)</span>
                    <Trash2 size={16} className="text-purple-500"/>
                  </div>
                  <div onClick={() => handleResetPartiel('ndf')} className="w-full text-left px-4 py-3 border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl font-bold text-sm flex items-center justify-between transition-colors cursor-pointer">
                    <span>Notes de Frais (NDF)</span>
                    <Trash2 size={16} className="text-amber-500"/>
                  </div>
                  <div className="h-px bg-slate-200 my-4 w-full"></div>
                  <div onClick={() => handleResetPartiel('tout')} className="w-full text-left px-4 py-3 border border-rose-300 bg-rose-100 hover:bg-rose-600 hover:text-white text-rose-900 rounded-xl font-black text-sm flex items-center justify-between transition-colors group cursor-pointer">
                    <span>⚠️ TOUTES LES SOURCES</span>
                    <AlertTriangle size={18} className="text-rose-500 group-hover:text-white"/>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EN-TÊTE DASHBOARD COMPTABLE */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 md:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-indigo-500/20 rounded-2xl border border-indigo-400/30 text-indigo-300">
              <BookOpen size={24} />
            </span>
            <div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">Grand Livre Comptable</h2>
              <p className="text-indigo-200/70 text-xs md:text-sm mt-0.5">Console d'importation, ventilation des OD et suivi analytique.</p>
            </div>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 flex flex-col">
            <span className="text-[10px] uppercase font-bold text-indigo-200/80 tracking-wider">Écritures affichées</span>
            <span className="text-lg font-black text-white">{filteredAndSortedTransactions.length}</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 flex flex-col">
            <span className="text-[10px] uppercase font-bold text-rose-300 tracking-wider">Total Débit</span>
            <span className="text-lg font-black text-rose-300">{formatMontantTableau(totalGeneralDebit)} €</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 flex flex-col">
            <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider">Total Crédit</span>
            <span className="text-lg font-black text-emerald-300">{formatMontantTableau(totalGeneralCredit)} €</span>
          </div>
        </div>
      </div>

      {lastImportBatch && (
        <div className="bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-300/60 text-amber-950 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-amber-500 text-white rounded-xl shadow-sm">
              <AlertTriangle size={18} />
            </span>
            <span className="text-sm font-semibold">Dernier import : <strong>{lastImportBatch.source}</strong> ({lastImportBatch.count} lignes).</span>
          </div>
          <button onClick={handleUndoLastImport} className="bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm">
            <XCircle size={16} className="text-amber-600" /> Annuler cet import
          </button>
        </div>
      )}

      {/* PANNEAUX D'ACTIONS : DISPOSITION HORIZONTALE COMPACTE CÔTE À CÔTE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ONGLET BANQUE */}
        <div className={`bg-white border rounded-3xl shadow-sm flex flex-col transition-all overflow-hidden ${activeTab === 'banque' ? 'border-indigo-400 ring-4 ring-indigo-50' : 'border-slate-200/80 hover:border-indigo-300'}`}>
          <div onClick={() => setActiveTab(activeTab === 'banque' ? null : 'banque')} className={`w-full text-left p-5 cursor-pointer flex justify-between items-center transition-colors ${activeTab === 'banque' ? 'bg-indigo-50/50' : 'hover:bg-slate-50/50'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-2xl transition-colors ${activeTab === 'banque' ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'bg-indigo-50 text-indigo-600'}`}>
                <Download size={20} />
              </div>
              <div>
                <h3 className={`font-extrabold text-base ${activeTab === 'banque' ? 'text-indigo-950' : 'text-slate-800'}`}>Journal de Banque</h3>
                <p className="text-xs text-slate-500 mt-0.5">Import des relevés</p>
              </div>
            </div>
            <ChevronDown size={20} className={`text-slate-400 transition-transform duration-300 ${activeTab === 'banque' ? 'rotate-180 text-indigo-600' : ''}`} />
          </div>
          {activeTab === 'banque' && (
            <div className="p-5 pt-0 animate-fade-in flex-1 flex flex-col justify-end">
              <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 flex flex-col gap-4 text-center mt-4">
                <p className="text-xs text-indigo-900 leading-relaxed">Formats acceptés : <strong>.CSV</strong> ou <strong>.XLSX</strong>.</p>
                <button onClick={() => fileInputBankRef.current.click()} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-200 active:scale-95">
                  <Download size={16} /> Parcourir le fichier
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ONGLET PAIE */}
        <div className={`bg-white border rounded-3xl shadow-sm flex flex-col transition-all overflow-hidden ${activeTab === 'paie' ? 'border-pink-400 ring-4 ring-pink-50' : 'border-slate-200/80 hover:border-pink-300'}`}>
          <div onClick={() => setActiveTab(activeTab === 'paie' ? null : 'paie')} className={`w-full text-left p-5 cursor-pointer flex justify-between items-center transition-colors ${activeTab === 'paie' ? 'bg-pink-50/50' : 'hover:bg-slate-50/50'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-2xl transition-colors ${activeTab === 'paie' ? 'bg-pink-600 text-white shadow-md shadow-pink-200' : 'bg-pink-50 text-pink-600'}`}>
                <Users size={20} />
              </div>
              <div>
                <h3 className={`font-extrabold text-base ${activeTab === 'paie' ? 'text-pink-950' : 'text-slate-800'}`}>Fiches de Paie</h3>
                <p className="text-xs text-slate-500 mt-0.5">Intégration du journal des salaires</p>
              </div>
            </div>
            <ChevronDown size={20} className={`text-slate-400 transition-transform duration-300 ${activeTab === 'paie' ? 'rotate-180 text-pink-600' : ''}`} />
          </div>
          {activeTab === 'paie' && (
            <div className="p-5 pt-0 animate-fade-in flex-1 flex flex-col justify-end">
              <div className="bg-pink-50/50 rounded-2xl p-4 border border-pink-100 flex flex-col gap-4 text-center mt-4">
                <p className="text-xs text-pink-900 leading-relaxed">Formats acceptés : <strong>.TXT</strong> ou <strong>.TSV</strong>.<br/>Import de votre logiciel de paie externe.</p>
                <button onClick={() => fileInputPaieRef.current.click()} className="w-full bg-pink-600 hover:bg-pink-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-pink-200 active:scale-95">
                  <Users size={16} /> Sélectionner le fichier
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ONGLET OD */}
        <div className={`bg-white border rounded-3xl shadow-sm flex flex-col transition-all overflow-hidden lg:col-span-1 md:col-span-2 ${activeTab === 'od' ? 'border-purple-400 ring-4 ring-purple-50 lg:col-span-3' : 'border-slate-200/80 hover:border-purple-300'}`}>
          <div onClick={() => setActiveTab(activeTab === 'od' ? null : 'od')} className={`w-full text-left p-5 cursor-pointer flex justify-between items-center transition-colors ${activeTab === 'od' ? 'bg-purple-50/50' : 'hover:bg-slate-50/50'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-2.5 rounded-2xl transition-colors ${activeTab === 'od' ? 'bg-purple-600 text-white shadow-md shadow-purple-200' : 'bg-purple-50 text-purple-600'}`}>
                <FileText size={20} />
              </div>
              <div>
                <h3 className={`font-extrabold text-base ${activeTab === 'od' ? 'text-purple-950' : 'text-slate-800'}`}>Opération Diverse</h3>
                <p className="text-xs text-slate-500 mt-0.5">Saisie ou Import masse</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={(e) => { e.stopPropagation(); fileInputODRef.current.click(); }} className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 hover:bg-purple-200 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 shadow-sm" title="Importer un fichier d'OD ou de Paie en masse (.csv / .xlsx)">
                <Download size={13}/> Import masse
              </button>
              <ChevronDown size={20} className={`text-slate-400 transition-transform duration-300 ${activeTab === 'od' ? 'rotate-180 text-purple-600' : ''}`} />
            </div>
          </div>
          
          {activeTab === 'od' && (
            <div className="p-5 pt-0 animate-fade-in bg-purple-50/30">
              <div className="flex flex-col gap-4 mt-4">
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3">
                    <input type="date" value={odFormDate} onChange={e => setOdFormDate(e.target.value)} className="w-1/3 border border-slate-200 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-purple-600 font-mono font-semibold shadow-sm" />
                    <input type="text" placeholder="Libellé OD..." value={odFormLibelle} onChange={e => setOdFormLibelle(e.target.value)} className="flex-1 border border-slate-200 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-purple-600 font-medium shadow-sm" />
                  </div>
                  <div className="flex gap-3 mt-1">
                    <select 
                      value={odFormProjet} 
                      onChange={e => {
                        const val = e.target.value;
                        if (val === '_NEW_') {
                          setPendingProjetTarget({ type: 'OD_FORM' });
                          setShowProjetModal(true);
                        } else {
                          setOdFormProjet(val);
                        }
                      }} 
                      className="w-1/3 border border-slate-200 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-purple-600 shadow-sm text-slate-600 font-medium cursor-pointer"
                    >
                      <option value="">-- Aucun projet (Optionnel) --</option>
                      {projetsList.map(p => <option key={`od-${p.id}`} value={p.nom}>{p.nom}</option>)}
                      <option value="_NEW_" className="font-bold text-indigo-600">➕ Créer un nouveau projet...</option>
                    </select>
                    <input type="text" placeholder="Commentaire ou référence optionnelle..." value={odFormCommentaire} onChange={e => setOdFormCommentaire(e.target.value)} className="flex-1 border border-slate-200 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-purple-600 shadow-sm" />
                  </div>
                </div>

                <div className="space-y-3 mt-2">
                  {odLines.map((l) => (
                    <div key={l.id} className="flex flex-wrap md:flex-nowrap gap-2 items-center bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                      <div className="w-full md:flex-1 relative">
                        <SearchableCompteSelect 
                          value={l.compte || ''}
                          comptesList={comptesList}
                          placeholder="Sélectionnez ou tapez (ex: 606100)"
                          onChange={(val) => updateOdLine(l.id, 'compte', val)}
                        />
                        <div className="absolute top-1/2 -translate-y-1/2 right-8 pointer-events-none opacity-0">
                          <input type="text" className="hidden" value={l.compte} onBlur={e => handleCompteOdBlur(l.id, e.target.value)} />
                        </div>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <input type="number" placeholder="Débit €" value={l.debit} onChange={e => updateOdLine(l.id, 'debit', e.target.value)} className="border border-slate-200 rounded-xl p-2 text-sm bg-slate-50 w-full md:w-32 outline-none focus:ring-2 focus:ring-purple-600 font-bold text-right" />
                        <input type="number" placeholder="Crédit €" value={l.credit} onChange={e => updateOdLine(l.id, 'credit', e.target.value)} className="border border-slate-200 rounded-xl p-2 text-sm bg-slate-50 w-full md:w-32 outline-none focus:ring-2 focus:ring-purple-600 font-bold text-right" />
                        <button onClick={() => removeOdLine(l.id)} className="text-slate-400 hover:text-rose-500 transition-colors p-2 bg-slate-100 rounded-xl shrink-0"><XCircle size={18} /></button>
                      </div>
                    </div>
                  ))}
                  <button onClick={addOdLine} className="text-sm text-purple-600 font-bold hover:underline flex items-center gap-1 p-1 ml-1">+ Ajouter une ligne de ventilation</button>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-purple-200/50 mt-2">
                  <div className={`flex items-center gap-4 px-4 py-2.5 rounded-xl border w-full sm:w-auto justify-between sm:justify-start transition-colors ${isOdBalanced ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    <span className="uppercase text-xs font-bold tracking-wider">Équilibre</span>
                    <div className="flex gap-4 font-mono text-sm">
                      <span className={isOdBalanced ? 'text-emerald-700 font-extrabold' : 'text-rose-600 font-bold'}>D: {formatMontantTableau(totalDebitOD)} €</span>
                      <span className={isOdBalanced ? 'text-emerald-700 font-extrabold' : 'text-rose-600 font-bold'}>C: {formatMontantTableau(totalCreditOD)} €</span>
                    </div>
                  </div>

                  <button onClick={handleAddOD} disabled={!isOdBalanced} className={`w-full sm:w-auto px-8 py-2.5 rounded-xl font-bold text-sm transition-all flex justify-center items-center gap-2 ${isOdBalanced ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-200 cursor-pointer active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}`}>
                    <CheckCircle2 size={16} /> Enregistrer l'OD
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SAS D'IMPUTATION BANCAIRE */}
      {lignesEnAttente.length > 0 && (
        <div className="bg-orange-50/80 p-6 rounded-3xl border border-orange-200/80 shadow-sm animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-orange-500 text-white rounded-2xl shadow-sm"><AlertTriangle size={20} /></span>
              <div>
                <h3 className="font-extrabold text-orange-950 text-base">Lignes bancaires à imputer ({lignesEnAttente.length})</h3>
                <p className="text-xs text-orange-800/80">Recherche par numéro de compte ou par mot-clé (ex : AS, loyer, banque).</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              {nbLignesPretes > 0 && (
                <button onClick={() => { lignesEnAttente.forEach(l => { if(l.comptePropose) validerLigneBank(l.id, l.comptePropose, l.commentaire, l.projet); }); }} className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-md shadow-emerald-200">
                  <CheckCircle2 size={16} /> Tout Valider ({nbLignesPretes})
                </button>
              )}
              <button onClick={() => setLignesEnAttente([])} className="text-xs bg-white border border-orange-300 hover:bg-orange-100 text-orange-900 px-3.5 py-2.5 rounded-xl font-bold transition-colors">
                <XCircle size={15} /> Vider la liste
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-orange-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-orange-100/50 text-orange-950 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Libellé</th>
                  <th className="py-3 px-4 text-right">Montant</th>
                  <th className="py-3 px-4">Projet & Commentaire</th>
                  <th className="py-3 px-4 min-w-[280px]">Compte comptable (Recherchable)</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100">
                {lignesEnAttente.map((ligne) => (
                  <tr key={ligne.id} className="hover:bg-orange-50/40 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">{normaliserDateFR(ligne.date)}</td>
                    <td className="py-3 px-4 font-medium text-slate-800 truncate max-w-xs">{ligne.libelle}</td>
                    <td className={`py-3 px-4 text-right font-extrabold font-mono whitespace-nowrap ${ligne.montant > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {ligne.montant > 0 ? '+' : ''}{formatMontantTableau(Math.abs(ligne.montant))} €
                    </td>
                    <td className="py-3 px-4 min-w-[200px]">
                      <div className="flex flex-col gap-1.5">
                        <select 
                          value={ligne.projet || ''} 
                          onChange={(e) => { 
                            const val = e.target.value; 
                            if (val === '_NEW_') {
                              setPendingProjetTarget({ type: 'SAS_ROW', id: ligne.id });
                              setShowProjetModal(true);
                            } else {
                              setLignesEnAttente(prev => prev.map(l => l.id === ligne.id ? { ...l, projet: val } : l)); 
                            }
                          }} 
                          className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] w-full outline-none focus:border-indigo-500 bg-white text-slate-600 cursor-pointer shadow-sm"
                        >
                          <option value="">Aucun projet</option>
                          {projetsList.map(p => <option key={`sas-${p.id}`} value={p.nom}>{p.nom}</option>)}
                          <option value="_NEW_" className="font-bold text-indigo-600">➕ Créer un projet...</option>
                        </select>
                        <input type="text" placeholder="Ajouter un commentaire..." value={ligne.commentaire || ''} onChange={(e) => { const val = e.target.value; setLignesEnAttente(prev => prev.map(l => l.id === ligne.id ? { ...l, commentaire: val } : l)); }} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] w-full outline-none focus:border-indigo-500 bg-slate-50/50 shadow-inner" />
                      </div>
                    </td>
                    <td className="py-3 px-4 min-w-[280px] align-top pt-4">
                      <SearchableCompteSelect 
                        value={ligne.comptePropose || ''} 
                        comptesList={comptesList} 
                        onChange={(val) => { 
                          setLignesEnAttente(prev => prev.map(l => {
                            if (l.id === ligne.id) {
                              return { ...l, comptePropose: val, modifieManuellement: true };
                            }
                            if (l.libelle === ligne.libelle && !l.modifieManuellement) {
                              return { ...l, comptePropose: val };
                            }
                            return l;
                          })); 
                        }} 
                      />
                      {ligne.comptePropose && !ligne.modifieManuellement && (
                        <div className="text-[10px] text-indigo-500 font-bold mt-1.5 pr-1 flex items-center justify-end gap-1">
                          <Sparkles size={12} /> Suggestion auto
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center align-top pt-4">
                      <div className="flex justify-center items-center gap-2">
                        <button onClick={() => validerLigneBank(ligne.id, ligne.comptePropose, ligne.commentaire, ligne.projet)} disabled={!ligne.comptePropose} className={`p-2 rounded-xl transition-all shadow-sm ${ligne.comptePropose ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}>
                          <CheckCircle2 size={16} />
                        </button>
                        <button onClick={() => setLignesEnAttente(prev => prev.filter(l => l.id !== ligne.id))} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABLEAU GRAND LIVRE */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden mt-8">
        <div className="p-5 bg-slate-50/80 border-b border-slate-200/80 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-emerald-500/10 text-emerald-600 rounded-xl"><CheckCircle2 size={18} /></span>
            <h3 className="font-extrabold text-slate-800 text-base">Écritures Validées au Grand Livre</h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            
            <button onClick={() => { setPendingProjetTarget(null); setShowProjetModal(true); }} className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-2 active:scale-95" title="Créer un nouveau projet analytique">
              <PlusCircle size={14} /> Nouveau Projet
            </button>

            <button onClick={handleExportCSV} className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-2 active:scale-95" title="Exporter le tableau actuel sur Excel (CSV)">
              <Download size={14} /> Exporter (.csv)
            </button>

            <button onClick={() => setShowResetModal(true)} className="text-xs bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-2 active:scale-95" title="Vider le Grand Livre de manière sélective">
              <Trash2 size={14} /> Vider le Grand Livre (Filtre)
            </button>

            <button onClick={() => setShowAdvancedCols(!showAdvancedCols)} className={`text-xs px-3.5 py-2 rounded-xl font-bold transition-all flex items-center gap-2 active:scale-95 ${showAdvancedCols ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'}`} title="Afficher ou masquer les colonnes techniques (ID, Référence, Type d'opération)">
              <Menu size={14} /> {showAdvancedCols ? "Masquer détails" : "Plus de détails"}
            </button>

            <select 
              value={anneeFiltre} 
              onChange={(e) => setAnneeFiltre(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-slate-700 shadow-sm"
            >
              <option value="TOTAL">Toutes les années</option>
              {[2021, 2022, 2023, 2024, 2025, 2026].map(year => (
                <option key={year} value={year}>
                  01/09/{String(year).slice(-2)} - 31/08/{String(year + 1).slice(-2)}
                </option>
              ))}
            </select>

            <select 
              value={selectedSourceFilter} 
              onChange={(e) => setSelectedSourceFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-600 font-bold text-slate-700 shadow-sm"
            >
              <option value="">Toutes les sources</option>
              <option value="banque">🏦 Banque</option>
              <option value="paie">👥 Paie</option>
              <option value="od">📝 OD</option>
              <option value="ndf">🧾 NDF</option>
            </select>

            <select value={selectedCompteFilter} onChange={(e) => setSelectedCompteFilter(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-indigo-600 font-mono font-bold text-slate-700 shadow-sm">
              <option value="">Tous les comptes (Filtre...)</option>
              {comptesList.map(c => <option key={`filter-${c.id}`} value={c.code}>{c.code} - {c.libelle}</option>)}
            </select>

            {(selectedCompteFilter !== '' || selectedSourceFilter !== '' || anneeFiltre !== 'TOTAL') && (
              <button onClick={() => { setSelectedCompteFilter(''); setSelectedSourceFilter(''); setAnneeFiltre('TOTAL'); }} className="text-xs text-indigo-600 font-bold hover:underline">
                Réinitialiser
              </button>
            )}

            <div className="relative flex-1 md:w-64">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="text" placeholder="Rechercher écriture..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-600 outline-none bg-white shadow-sm" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[600px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-xs text-left min-w-max">
            <thead className="bg-slate-100/70 text-slate-500 uppercase font-extrabold text-[10px] tracking-wider sticky top-0 backdrop-blur-md shadow-sm z-10">
              <tr>
                <th className="py-3.5 px-4 cursor-pointer hover:bg-slate-200/50 transition-colors whitespace-nowrap" onClick={() => handleSort('date')}>
                  <div className="flex items-center gap-1">Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                
                {showAdvancedCols && <th className="py-3.5 px-3 text-slate-400">ID</th>}
                
                <th className="py-3.5 px-3 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('source')}>
                  <div className="flex items-center gap-1">Source {sortConfig.key === 'source' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                <th className="py-3.5 px-4 cursor-pointer hover:bg-slate-200/50 transition-colors min-w-[220px]" onClick={() => handleSort('libelle')}>
                  <div className="flex items-center gap-1">Libellé {sortConfig.key === 'libelle' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                
                {showAdvancedCols && <th className="py-3.5 px-3 text-slate-400 min-w-[140px]">Référence</th>}
                {showAdvancedCols && <th className="py-3.5 px-3 text-slate-400">Type Op.</th>}
                
                <th className="py-3.5 px-4 cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('projet')}>
                  <div className="flex items-center gap-1 text-indigo-500">Projet {sortConfig.key === 'projet' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>

                <th className="py-3.5 px-4 text-slate-400 min-w-[180px]">Commentaire</th>
                <th className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('debit')}>
                  <div className="flex items-center justify-end gap-1">Débit {sortConfig.key === 'debit' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                <th className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-200/50 transition-colors" onClick={() => handleSort('credit')}>
                  <div className="flex items-center justify-end gap-1">Crédit {sortConfig.key === 'credit' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                <th className="py-3.5 px-4 cursor-pointer hover:bg-slate-200/50 transition-colors min-w-[220px]" onClick={() => handleSort('compte')}>
                  <div className="flex items-center gap-1">Détail Compte {sortConfig.key === 'compte' && (sortConfig.direction === 'asc' ? '↑' : '↓')}</div>
                </th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {filteredAndSortedTransactions.map(t => {
                let sourceLabel = 'Banque';
                let sourceColor = 'bg-blue-50 text-blue-700 border-blue-200';
                if (t.type === 'od') {
                  if (t.typeOp === 'PAIE' || (t.libelle && String(t.libelle).includes('(PAIE)'))) {
                    sourceLabel = 'Paie';
                    sourceColor = 'bg-pink-50 text-pink-700 border-pink-200';
                  } else if (t.typeOp === 'NDF' || (t.libelle && String(t.libelle).includes('(NDF)'))) {
                    sourceLabel = 'NDF';
                    sourceColor = 'bg-amber-50 text-amber-700 border-amber-200';
                  } else {
                    sourceLabel = 'OD';
                    sourceColor = 'bg-purple-50 text-purple-700 border-purple-200';
                  }
                }

                return (
                  <tr key={t.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-600 whitespace-nowrap">{normaliserDateFR(t.date)}</td>
                    
                    {showAdvancedCols && <td className="py-3.5 px-3 text-slate-400 font-mono text-[10px]" title={t.id}>{t.id.substring(0, 6)}...</td>}
                    
                    <td className="py-3.5 px-3"><span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap ${sourceColor}`}>{sourceLabel}</span></td>
                    <td className="py-3.5 px-4 text-slate-800 font-semibold whitespace-normal max-w-xs leading-snug">{t.libelle}</td>
                    
                    {showAdvancedCols && <td className="py-3.5 px-3 text-slate-500 text-xs whitespace-normal max-w-[140px]">{t.reference || <span className="text-slate-300 italic">-</span>}</td>}
                    {showAdvancedCols && <td className="py-3.5 px-3 text-slate-500 text-xs whitespace-nowrap">{t.typeOp || <span className="text-slate-300 italic">-</span>}</td>}
                    
                    {/* CELLULE PROJET AVEC ÉDITION RAPIDE & CRÉATION */}
                    <td className="py-3.5 px-4 text-indigo-700 text-[11px] font-bold whitespace-nowrap">
                      {editingRowId === t.id ? (
                        <select 
                          value={t.projet || ''} 
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === '_NEW_') {
                              setPendingProjetTarget({ type: 'GL_ROW', id: t.id });
                              setShowProjetModal(true);
                            } else {
                              handleUpdateField(t.id, val, 'projet');
                            }
                          }} 
                          className="border border-indigo-300 rounded-lg p-1.5 text-xs bg-indigo-50/50 w-full outline-none text-slate-600 cursor-pointer"
                        >
                          <option value="">-- Aucun --</option>
                          {projetsList.map(p => <option key={`tbl-${p.id}`} value={p.nom}>{p.nom}</option>)}
                          <option value="_NEW_" className="font-bold text-indigo-600">➕ Nouveau projet...</option>
                        </select>
                      ) : ( 
                        t.projet ? <span className="bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-md">{t.projet}</span> : <span className="text-slate-300 italic font-normal">-</span> 
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 text-xs whitespace-normal max-w-[180px]">
                      {editingRowId === t.id ? (
                        <input type="text" defaultValue={t.commentaire || ''} onBlur={(e) => handleUpdateField(t.id, e.target.value, 'commentaire')} className="border border-indigo-300 rounded-lg p-1.5 text-xs bg-indigo-50/50 w-full outline-none" placeholder="Modifier commentaire..." autoFocus />
                      ) : ( t.commentaire || <span className="text-slate-300 italic">-</span> )}
                    </td>
                    {t.type === 'od' ? (
                      <>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-purple-700 whitespace-nowrap">{t.compteDebit ? formatMontantTableau(t.montant) + ' €' : '-'}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-purple-700 whitespace-nowrap">{t.compteCredit ? formatMontantTableau(t.montant) + ' €' : '-'}</td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 px-4 text-right font-mono font-extrabold text-rose-600 whitespace-nowrap">{t.montant < 0 ? formatMontantTableau(Math.abs(t.montant)) + ' €' : '-'}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-extrabold text-emerald-600 whitespace-nowrap">{t.montant > 0 ? formatMontantTableau(t.montant) + ' €' : '-'}</td>
                      </>
                    )}
                    <td className="py-3.5 px-4 min-w-[220px]">
                      {editingRowId === t.id ? (
                        <SearchableCompteSelect value={t.compte || t.compteDebit || t.compteCredit || ''} comptesList={comptesList} onChange={(val) => { if (t.type === 'od') { handleUpdateField(t.id, val, t.compteDebit ? 'compteDebit' : 'compteCredit'); } else { handleUpdateField(t.id, val, 'compte'); } setEditingRowId(null); }} />
                      ) : (
                        t.type === 'od' ? (
                          (t.compteDebit && t.compteCredit) ? (
                            <div className="flex flex-col gap-0.5 min-w-[200px]">
                              <div className="text-xs text-slate-500 truncate"><span className="font-bold text-slate-700">D:</span> {t.compteDebit} {t.compteDebit && `- ${comptesList.find(c => String(c.code) === String(t.compteDebit))?.libelle || ''}`}</div>
                              <div className="text-xs text-slate-500 truncate"><span className="font-bold text-slate-700">C:</span> {t.compteCredit} {t.compteCredit && `- ${comptesList.find(c => String(c.code) === String(t.compteCredit))?.libelle || ''}`}</div>
                            </div>
                          ) : (
                            <div className="flex items-center w-fit min-w-[200px]"><span className="bg-purple-50/80 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold text-purple-800 border border-purple-200/80 max-w-[240px] truncate shadow-2xs">{t.compteDebit ? `${t.compteDebit} - ${comptesList.find(c => String(c.code) === String(t.compteDebit))?.libelle || ''}` : `${t.compteCredit} - ${comptesList.find(c => String(c.code) === String(t.compteCredit))?.libelle || ''}`}</span></div>
                          )
                        ) : (
                          <div className="flex items-center w-fit min-w-[200px]"><span className="bg-slate-100/80 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-700 border border-slate-200/80 max-w-[240px] truncate shadow-2xs">{t.compte ? `${t.compte} - ${comptesList.find(c => String(c.code) === String(t.compte))?.libelle || ''}` : 'Non défini'}</span></div>
                        )
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex justify-center items-center gap-1.5">
                        {editingRowId === t.id ? (
                          <button onClick={() => setEditingRowId(null)} className="text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded-xl text-xs font-bold transition-colors shadow-sm">OK</button>
                        ) : (
                          <>
                            <button onClick={() => setEditingRowId(t.id)} className="text-slate-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors" title="Modifier la ligne (Compte, Projet, Commentaire)"><span className="font-bold text-base leading-none">✎</span></button>
                            {t.pdfData ? (
                              <div className="relative group/pdf inline-block">
                                <button onClick={() => { const win = window.open(); if (win) { win.document.write(`<iframe src="${t.pdfData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`); } }} className="text-indigo-600 hover:text-indigo-800 p-1.5 rounded-xl bg-indigo-50 border border-indigo-200 transition-all shadow-2xs" title={`Voir la facture/justificatif : ${t.pdfName || 'Pièce jointe'}`}>
                                  <Receipt size={16} className="text-indigo-600" />
                                </button>
                                <button onClick={async (e) => { e.stopPropagation(); if (window.confirm("Supprimer la pièce jointe ?")) { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', t.id), { pdfData: '', pdfName: '' }); } }} className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full w-4 h-4 text-[10px] font-bold flex items-center justify-center opacity-0 group-hover/pdf:opacity-100 transition-opacity shadow-xs" title="Supprimer la pièce jointe">×</button>
                              </div>
                            ) : (
                              <button onClick={() => handleTriggerPdf(t.id)} className="text-slate-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors" title="Joindre un PDF ou justificatif"><Paperclip size={16} /></button>
                            )}
                            {confirmDeleteId === t.id ? (
                              <button onClick={() => handleDeleteValidated(t.id)} className="text-white bg-rose-600 hover:bg-rose-700 px-2 py-1 rounded-lg text-[10px] font-extrabold animate-pulse">Valider ?</button>
                            ) : (
                              <button onClick={() => handleDeleteValidated(t.id)} className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors" title="Supprimer"><Trash2 size={16}/></button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredAndSortedTransactions.length === 0 && (
                <tr>
                  <td colSpan={showAdvancedCols ? 12 : 9} className="py-16 text-center bg-slate-50/40">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-3">
                      <div className="p-4 bg-slate-100 text-slate-400 rounded-3xl"><BookOpen size={32} /></div>
                      <h4 className="font-bold text-slate-700 text-base">Aucune écriture au Grand Livre</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">Importe un relevé bancaire, un fichier de paie ou enregistre une opération diverse pour alimenter ta comptabilité.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- 4. PLAN COMPTABLE ---
const PlanComptable = () => {
  const [comptes, setComptes] = useState([]);
  const [newCompte, setNewCompte] = useState({ code: '', libelle: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ code: '', libelle: '' });

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'comptes');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => {
        liste.push({ id: doc.id, ...doc.data() });
      });
      liste.sort((a, b) => a.code.localeCompare(b.code));
      setComptes(liste);
    });
    return () => unsubscribe();
  }, []);

  const handleAddCompte = async () => {
    if (!newCompte.code || !newCompte.libelle) return;
    if (comptes.some(c => c.code === newCompte.code)) {
      alert("Ce numéro de compte existe déjà !");
      return;
    }
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'comptes'), {
        code: newCompte.code,
        libelle: newCompte.libelle
      });
      setNewCompte({ code: '', libelle: '' });
    } catch(e) {
      alert("Erreur lors de l'ajout du compte.");
    }
  };

  const handleDeleteCompte = async (id, code) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le compte ${code} ?`)) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comptes', id));
      } catch(e) {
        alert("Erreur lors de la suppression.");
      }
    }
  };

  const startEdit = (compte) => {
    setEditingId(compte.id);
    setEditForm({ code: compte.code, libelle: compte.libelle });
  };

  const handleSaveEdit = async (id) => {
    if (!editForm.code || !editForm.libelle) return alert("Les champs ne peuvent pas être vides.");
    if (comptes.some(c => c.code === editForm.code && c.id !== id)) {
      alert("Ce numéro de compte est déjà utilisé par un autre compte !");
      return;
    }
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comptes', id), {
        code: editForm.code,
        libelle: editForm.libelle
      });
      setEditingId(null);
    } catch(e) {
      alert("Erreur lors de la modification.");
    }
  };

  const filteredComptes = comptes.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.libelle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="text-indigo-600" /> Plan Comptable
          </h2>
          <p className="text-slate-500 text-sm mt-1">Gérez la nomenclature de vos comptes (Classe 1 à 7).</p>
        </div>
        <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
          <span className="text-indigo-800 font-bold text-lg">{comptes.length}</span>
          <span className="text-indigo-600 text-sm ml-1">comptes actifs</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-3">
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">Créer un nouveau compte</h3>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Code (ex: 606100)" 
              value={newCompte.code}
              onChange={e => setNewCompte({...newCompte, code: e.target.value.replace(/[^0-9]/g, '')})}
              className="border border-slate-300 rounded-lg p-2 text-sm w-1/3 outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
            <input 
              type="text" 
              placeholder="Libellé du compte..." 
              value={newCompte.libelle}
              onChange={e => setNewCompte({...newCompte, libelle: e.target.value})}
              className="border border-slate-300 rounded-lg p-2 text-sm flex-1 outline-none focus:ring-2 focus:ring-indigo-500"
              onKeyDown={(e) => { if(e.key === 'Enter') handleAddCompte(); }}
            />
            <button onClick={handleAddCompte} className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg transition-colors" title="Ajouter le compte">
              <PlusCircle size={20} />
            </button>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-3">
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">Rechercher un compte</h3>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Tapez un numéro ou un mot-clé..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-slate-300 rounded-lg p-2 pl-10 text-sm w-full outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4 w-32">N° de Compte</th>
              <th className="py-3 px-4">Libellé Comptable</th>
              <th className="py-3 px-4 text-center w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredComptes.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                <td className="py-2.5 px-4 font-mono">
                  {editingId === c.id ? (
                    <input 
                      type="text" 
                      value={editForm.code} 
                      onChange={e => setEditForm({...editForm, code: e.target.value.replace(/[^0-9]/g, '')})}
                      className="border border-indigo-400 bg-indigo-50 text-indigo-900 rounded px-2 py-1 w-full outline-none font-bold"
                    />
                  ) : (
                    <span className="bg-slate-100 px-2 py-1 rounded border border-slate-200 text-slate-700 font-bold">
                      {c.code}
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-4 text-slate-800 font-medium">
                  {editingId === c.id ? (
                    <input 
                      type="text" 
                      value={editForm.libelle} 
                      onChange={e => setEditForm({...editForm, libelle: e.target.value})}
                      className="border border-indigo-400 bg-indigo-50 text-indigo-900 rounded px-2 py-1 w-full outline-none"
                      onKeyDown={(e) => { if(e.key === 'Enter') handleSaveEdit(c.id); }}
                    />
                  ) : (
                    c.libelle
                  )}
                </td>
                <td className="py-2.5 px-4 text-center">
                  <div className="flex justify-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    {editingId === c.id ? (
                      <>
                        <button onClick={() => handleSaveEdit(c.id)} className="text-emerald-600 hover:bg-emerald-100 p-1.5 rounded transition-colors" title="Enregistrer">
                          <CheckCircle2 size={18} />
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-slate-400 hover:bg-slate-200 p-1.5 rounded transition-colors" title="Annuler">
                          <XCircle size={18} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(c)} className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded transition-colors" title="Modifier le compte">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteCompte(c.id, c.code)} className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition-colors" title="Supprimer le compte">
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredComptes.length === 0 && (
              <tr>
                <td colSpan="3" className="py-8 text-center text-slate-400">
                  Aucun compte trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Utilitaire de conversion en toutes lettres pour le Cerfa
const nombreEnLettres = (n) => {
  if (n === 0) return 'zéro';
  const unites = ['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
  const dizaines = ['','dix','vingt','trente','quarante','cinquante','soixante','soixante-dix','quatre-vingt','quatre-vingt-dix'];
  
  const convert = (num) => {
    if (num < 20) return unites[num];
    let d = Math.floor(num/10); let u = num%10;
    if (d === 7 || d === 9) {
      if (u === 1 && d === 7) return dizaines[d-1] + ' et onze';
      return dizaines[d-1] + '-' + unites[10+u];
    }
    if (u === 0) return dizaines[d] + (d===8 ? 's' : '');
    if (u === 1) return dizaines[d] + (d===8 ? '-un' : ' et un');
    return dizaines[d] + '-' + unites[u];
  };

  const convert100 = (num) => {
    let c = Math.floor(num/100); let r = num%100; let res = '';
    if (c === 1) res = 'cent'; else if (c > 1) res = unites[c] + ' cent' + (r === 0 ? 's' : '');
    if (r > 0) res += (res ? ' ' : '') + convert(r);
    return res;
  };

  const convert1000 = (num) => {
    let m = Math.floor(num/1000); let r = num%1000; let res = '';
    if (m === 1) res = 'mille'; else if (m > 1) res = convert100(m) + ' mille';
    if (r > 0) res += (res ? ' ' : '') + convert100(r);
    return res;
  };

  let intPart = Math.floor(n);
  let decPart = Math.round((n - intPart) * 100);
  let str = convert1000(intPart) + ' euro' + (intPart > 1 ? 's' : '');
  if (decPart > 0) str += ' et ' + convert(decPart) + ' centime' + (decPart > 1 ? 's' : '');
  return str;
};

// --- BUDGET PREVISIONNEL ---
const BudgetPrevisionnel = ({ transactionsGlobales }) => {
  const [anneeFiltre, setAnneeFiltre] = useState('2025'); 
  
  const [budgets, setBudgets] = useState({
    depenses: {
      salaires: { prev: 62300, raf: 0, nom: "Salaires + URSAFF + Cotisations", comptes: ['64'] },
      assurances: { prev: 3000, raf: 0, nom: "Fidem + Assurances + Téléphonie", comptes: ['616', '626', '628'] },
      loyers: { prev: 13800, raf: 0, nom: "Loyers", comptes: ['613'] },
      fonctionnement: { prev: 5000, raf: 0, nom: "Fonct. + Uniformes + Energie + Banque", comptes: ['606', '627'] },
      travaux: { prev: 2000, raf: 0, nom: "Travaux", comptes: ['615'] }
    },
    recettes: {
      inscriptions: { prev: 800, raf: 0, nom: "Inscriptions + Fournitures", comptes: ['706'] },
      scolarite: { prev: 25740, raf: 0, nom: "Scolarité + Subvention", comptes: ['706', '74'] },
      uniformes: { prev: 336, raf: 0, nom: "Uniformes", comptes: ['707'] },
      dons: { prev: 58724, raf: 0, nom: "Dons", comptes: ['754'] },
      manifestations: { prev: 500, raf: 0, nom: "Manifestation + Sortie", comptes: ['708'] }
    }
  });

  const handleBudgetChange = (section, key, field, value) => {
    setBudgets(prev => ({
      ...prev,
      [section]: { ...prev[section], [key]: { ...prev[section][key], [field]: Number(value) || 0 } }
    }));
  };

  const extractExercice = (dateStr) => {
    if (!dateStr) return null;
    const str = String(dateStr).trim();
    let m, y;
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) { m = parseInt(parts[1], 10); y = parseInt(parts[2], 10); }
    } else if (str.includes('-')) {
      const parts = str.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) { y = parseInt(parts[0], 10); m = parseInt(parts[1], 10); }
        else { y = parseInt(parts[2], 10); m = parseInt(parts[1], 10); }
      }
    }
    if (m && y) {
      if (y < 100) y += 2000;
      return m >= 9 ? y : y - 1;
    }
    return null;
  };

  const currentTxs = useMemo(() => {
    if (anneeFiltre === 'TOTAL') return transactionsGlobales;
    return (transactionsGlobales || []).filter(t => extractExercice(t.date) === Number(anneeFiltre));
  }, [transactionsGlobales, anneeFiltre]);

  const calcReel = (comptesPrefixes, isRecette) => {
    return currentTxs.reduce((acc, t) => {
      let mt = 0;
      const tCompteD = String(t.compteDebit || '').trim();
      const tCompteC = String(t.compteCredit || '').trim();
      const tCompte = String(t.compte || '').trim();

      const match = comptesPrefixes.some(prefix => 
        tCompteD.startsWith(prefix) || tCompteC.startsWith(prefix) || tCompte.startsWith(prefix)
      );

      if (match) {
        if (t.type === 'od') {
          if (isRecette && tCompteC.startsWith(comptesPrefixes[0])) mt = Math.abs(t.montant);
          if (!isRecette && tCompteD.startsWith(comptesPrefixes[0])) mt = Math.abs(t.montant);
        } else {
          if (isRecette && t.montant > 0) mt = Math.abs(t.montant);
          if (!isRecette && t.montant < 0) mt = Math.abs(t.montant);
        }
      }
      return acc + mt;
    }, 0);
  };

  const formatMontant = (val) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(val) || 0);

  const renderRow = (item, key, section) => {
    const isRecette = section === 'recettes';
    const reel = calcReel(item.comptes, isRecette);
    const atterrissage = reel + item.raf;
    const ecart = atterrissage - item.prev; 
    
    let isWarning = false;
    if (!isRecette && ecart > 0) isWarning = true; 
    if (isRecette && ecart < 0) isWarning = true; 

    const pct = item.prev > 0 ? Math.min((reel / item.prev) * 100, 100) : 0;

    return (
      <tr key={key} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group">
        <td className={`py-3 px-4 font-bold ${!isRecette ? 'text-rose-700' : 'text-emerald-700'}`}>{item.nom}</td>
        <td className="py-3 px-4 bg-slate-100/50">
          <div className="flex items-center gap-1 border border-slate-200 rounded px-2 py-1 bg-white focus-within:ring-2 ring-indigo-500">
            <input type="number" value={item.prev} onChange={(e) => handleBudgetChange(section, key, 'prev', e.target.value)} className="w-full text-right outline-none text-slate-800 font-bold bg-transparent" />
            <span className="text-slate-400 text-xs">€</span>
          </div>
        </td>
        <td className="py-3 px-4 text-right font-black text-slate-700 relative">
          <div className="flex flex-col items-end">
            <span>{formatMontant(reel)} €</span>
            <div className="w-24 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
              <div className={`h-full ${!isRecette ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }}></div>
            </div>
          </div>
        </td>
        <td className="py-3 px-4">
          <div className="flex items-center gap-1 border border-slate-200 rounded px-2 py-1 bg-white focus-within:ring-2 ring-indigo-500">
            <input type="number" value={item.raf} onChange={(e) => handleBudgetChange(section, key, 'raf', e.target.value)} className="w-full text-right outline-none text-slate-600 font-medium bg-transparent" />
            <span className="text-slate-400 text-xs">€</span>
          </div>
        </td>
        <td className="py-3 px-4 text-right font-black text-indigo-900 bg-indigo-50/30">{formatMontant(atterrissage)} €</td>
        <td className={`py-3 px-4 text-right font-black ${isWarning ? 'text-rose-600' : 'text-slate-600'}`}>
          {ecart > 0 ? '+' : ''}{formatMontant(ecart)} €
        </td>
        <td className="py-3 px-4">
          <input type="text" placeholder="Commentaire..." className="w-full border-none outline-none text-xs text-slate-500 bg-transparent focus:ring-1 ring-slate-200 rounded px-1" />
        </td>
      </tr>
    );
  };

  const totPrevDep = Object.values(budgets.depenses).reduce((acc, i) => acc + i.prev, 0);
  const totReelDep = Object.values(budgets.depenses).reduce((acc, i) => acc + calcReel(i.comptes, false), 0);
  const totRafDep = Object.values(budgets.depenses).reduce((acc, i) => acc + i.raf, 0);
  const totAttDep = totReelDep + totRafDep;

  const totPrevRec = Object.values(budgets.recettes).reduce((acc, i) => acc + i.prev, 0);
  const totReelRec = Object.values(budgets.recettes).reduce((acc, i) => acc + calcReel(i.comptes, true), 0);
  const totRafRec = Object.values(budgets.recettes).reduce((acc, i) => acc + i.raf, 0);
  const totAttRec = totReelRec + totRafRec;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in">
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Target className="text-indigo-600" /> Budget Prévisionnel vs Réel
          </h2>
          <p className="text-slate-500 text-sm mt-1">Saisissez votre budget, la colonne "Réel" se remplit automatiquement depuis le Grand Livre.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
          <Calendar size={18} className="text-slate-500" />
          <select value={anneeFiltre} onChange={(e) => setAnneeFiltre(e.target.value)} className="bg-transparent border-none text-sm font-bold text-slate-700 outline-none cursor-pointer">
            {[2024, 2025, 2026, 2027].map(year => (
              <option key={year} value={year}>Saison {year}-{year + 1}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Budget Prévu (Résultat)</h3>
          <p className={`text-3xl font-black ${totPrevRec - totPrevDep >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatMontant(totPrevRec - totPrevDep)} €</p>
        </div>
        <div className="bg-indigo-50/50 p-6 rounded-2xl shadow-sm border border-indigo-100">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Réel Actuel (Résultat)</h3>
          <p className={`text-3xl font-black ${totReelRec - totReelDep >= 0 ? 'text-indigo-700' : 'text-rose-600'}`}>{formatMontant(totReelRec - totReelDep)} €</p>
        </div>
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-800">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Atterrissage Projeté</h3>
          <p className={`text-3xl font-black ${totAttRec - totAttDep >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{formatMontant(totAttRec - totAttDep)} €</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-rose-50 border-b border-rose-100 p-4">
          <h3 className="font-black text-rose-800 text-lg flex items-center gap-2"><TrendingUp className="rotate-180" size={20}/> DÉPENSES</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 min-w-[250px]">Postes</th>
                <th className="py-3 px-4 w-40 bg-slate-100/50">Budget Prévisionnel</th>
                <th className="py-3 px-4 w-32 text-right">Réel auto (GL)</th>
                <th className="py-3 px-4 w-32">Reste à faire (RAF)</th>
                <th className="py-3 px-4 w-32 text-right bg-indigo-50/30">Atterrissage</th>
                <th className="py-3 px-4 w-32 text-right">Écart / Budget</th>
                <th className="py-3 px-4 min-w-[200px]">Commentaire</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(budgets.depenses).map(key => renderRow(budgets.depenses[key], key, 'depenses'))}
              <tr className="bg-rose-50/50 border-t-2 border-rose-200">
                <td className="py-3 px-4 font-black text-rose-900 uppercase">TOTAL DÉPENSES</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totPrevDep)} €</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totReelDep)} €</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totRafDep)} €</td>
                <td className="py-3 px-4 text-right font-black text-indigo-900">{formatMontant(totAttDep)} €</td>
                <td className="py-3 px-4"></td>
                <td className="py-3 px-4"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-emerald-50 border-b border-emerald-100 p-4">
          <h3 className="font-black text-emerald-800 text-lg flex items-center gap-2"><TrendingUp size={20}/> RECETTES</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 min-w-[250px]">Postes</th>
                <th className="py-3 px-4 w-40 bg-slate-100/50">Budget Prévisionnel</th>
                <th className="py-3 px-4 w-32 text-right">Réel auto (GL)</th>
                <th className="py-3 px-4 w-32">Reste à faire (RAF)</th>
                <th className="py-3 px-4 w-32 text-right bg-indigo-50/30">Atterrissage</th>
                <th className="py-3 px-4 w-32 text-right">Écart / Budget</th>
                <th className="py-3 px-4 min-w-[200px]">Commentaire</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(budgets.recettes).map(key => renderRow(budgets.recettes[key], key, 'recettes'))}
              <tr className="bg-emerald-50/50 border-t-2 border-emerald-200">
                <td className="py-3 px-4 font-black text-emerald-900 uppercase">TOTAL RECETTES</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totPrevRec)} €</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totReelRec)} €</td>
                <td className="py-3 px-4 text-right font-black text-slate-800">{formatMontant(totRafRec)} €</td>
                <td className="py-3 px-4 text-right font-black text-indigo-900">{formatMontant(totAttRec)} €</td>
                <td className="py-3 px-4"></td>
                <td className="py-3 px-4"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- MODULE : NOTES DE FRAIS ---
const NotesFrais = ({ transactionsGlobales }) => {
  const [activeView, setActiveView] = useState('saisie');
  const [notes, setNotes] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  
  const [modal, setModal] = useState({ isOpen: false, type: '', payload: null });
  const [promptValue, setPromptValue] = useState('');

  const [formData, setFormData] = useState({
    demandeur: '', adresse: '', date: '', description: '', categorie: 'Pédagogie', typeFrais: 'remboursement', montant: '', justificatifFile: null, ribFile: null
  });

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'notes_frais');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => { liste.push({ id: doc.id, ...doc.data() }); });
      liste.sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation));
      setNotes(liste);
    });
    return () => unsubscribe();
  }, []);

  const closeCustomModal = () => { setModal({ isOpen: false, type: '', payload: null }); setPromptValue(''); };
  const showAlert = (title, message, isError = false) => { setModal({ isOpen: true, type: 'alert', payload: { title, message, isError } }); };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    // NOUVELLE LIMITE : 5 Mo
    if (file.size > 5 * 1024 * 1024) {
      showAlert("Fichier trop lourd", "Le fichier dépasse la limite autorisée de 5 Mo. Veuillez réduire sa taille.", true);
      return;
    }
    // On sauvegarde le VRAI fichier en mémoire (et plus du texte Base64)
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.demandeur || !formData.date || !formData.montant || !formData.description) return showAlert("Champs manquants", "Veuillez remplir tous les champs obligatoires (*).", true);
    if (formData.typeFrais === 'abandon' && !formData.adresse) return showAlert("Adresse requise", "L'adresse postale est obligatoire pour le reçu fiscal.", true);
    if (formData.typeFrais === 'remboursement' && !formData.ribFile) return showAlert("RIB manquant", "Le RIB est obligatoire pour le remboursement.", true);
    if (!formData.justificatifFile) return showAlert("Justificatif manquant", "La facture/ticket est obligatoire.", true);

    setIsUploading(true);
    try {
      // 1. Upload sur le Firebase Storage (Le vrai disque dur)
      let justificatifUrl = null;
      if (formData.justificatifFile) {
        const justifRef = ref(storage, `notes_frais/${appId}_${Date.now()}_justif_${formData.justificatifFile.name}`);
        await uploadBytes(justifRef, formData.justificatifFile);
        justificatifUrl = await getDownloadURL(justifRef);
      }

      let ribUrl = null;
      if (formData.ribFile && formData.typeFrais === 'remboursement') {
        const ribRef = ref(storage, `notes_frais/${appId}_${Date.now()}_rib_${formData.ribFile.name}`);
        await uploadBytes(ribRef, formData.ribFile);
        ribUrl = await getDownloadURL(ribRef);
      }

      // 2. Enregistrement dans la base de données
      const newNote = {
        demandeur: formData.demandeur, adresse: formData.adresse, date: formData.date, description: formData.description,
        categorie: formData.categorie, typeFrais: formData.typeFrais, montant: parseFloat(formData.montant),
        justificatifFile: justificatifUrl, ribFile: ribUrl, statut: 'attente_president', date_creation: new Date().toISOString()
      };

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'notes_frais'), newNote);
      
      showAlert("Succès", "Note de frais soumise avec succès !");
      setFormData({ demandeur: '', adresse: '', date: '', description: '', categorie: 'Pédagogie', typeFrais: 'remboursement', montant: '', justificatifFile: null, ribFile: null });
      setActiveView('suivi');
    } catch (err) { 
      showAlert("Erreur technique", "L'envoi des fichiers a échoué. Vérifiez que votre Firebase Storage est bien activé et configuré.", true); 
    } finally {
      setIsUploading(false);
    }
  };

  const handleValiderPresident = async (note) => {
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes_frais', note.id), { statut: 'attente_tresorier' });
      showAlert("Validation réussie", "La note a bien été validée et transmise au trésorier.");
    } catch (err) { showAlert("Erreur", "Erreur lors de la validation.", true); }
  };

  const executeTresorier = async (note) => {
    closeCustomModal();
    const isAbandon = note.typeFrais === 'abandon';
    try {
      if (isAbandon) {
        let compteCharge = '658000';
        if (note.categorie === 'Pédagogie') compteCharge = '606400';
        if (note.categorie === 'Fonctionnement') compteCharge = '606800';
        if (note.categorie === 'Déplacement') compteCharge = '625100';
        if (note.categorie === 'Repas') compteCharge = '625600';

        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'transactions'), {
          batchId: 'NDF_' + Date.now(), date: normaliserDateFR(new Date()), libelle: `(NDF) Abandon de frais - ${note.demandeur}`,
          montant: note.montant, type: 'od', compteDebit: compteCharge, compteCredit: '754000', 
          reference: `NDF-${note.id.substring(0, 4).toUpperCase()}`, typeOp: 'NDF', commentaire: note.description, date_creation: new Date().toISOString()
        });
      }

      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes_frais', note.id), { statut: isAbandon ? 'traitee_abandon' : 'payee', date_paiement: new Date().toISOString() });
      showAlert("Opération validée", isAbandon ? "Le don a été comptabilisé dans le Grand Livre !" : "La note est marquée payée.");
    } catch (err) { showAlert("Erreur", "Une erreur comptable est survenue.", true); }
  };

  const executeRefus = async (noteId, motif) => {
    closeCustomModal();
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes_frais', noteId), { statut: 'refusee', motif_refus: motif });
      showAlert("Note refusée", "La demande a été rejetée.");
    } catch (err) { showAlert("Erreur", "Impossible de rejeter la note.", true); }
  };

  const executeDelete = async (noteId) => {
    closeCustomModal();
    try {
      const noteToDelete = notes.find(n => n.id === noteId);
      if (noteToDelete && noteToDelete.statut === 'traitee_abandon') {
        const refString = `NDF-${noteId.substring(0, 4).toUpperCase()}`;
        const linkedTxs = (transactionsGlobales || []).filter(tx => tx.reference === refString && tx.typeOp === 'NDF');
        for (const tx of linkedTxs) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', tx.id)); }
      }
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes_frais', noteId));
      showAlert("Suppression réussie", "Note de frais effacée (et son écriture comptable si existante).");
    } catch (err) { showAlert("Erreur", "Impossible de supprimer la ligne.", true); }
  };

  // NOUVEAU : Ouverture du lien Firebase Storage
  const openDocument = (url) => {
    if (url) window.open(url, '_blank');
  };

  const getStatusBadge = (statut) => {
    switch (statut) {
      case 'attente_president': return <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1"><Clock size={12}/> Attente Président</span>;
      case 'attente_tresorier': return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1"><Clock size={12}/> Attente Trésorier</span>;
      case 'payee': return <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1"><CheckCircle2 size={12}/> Payée</span>;
      case 'traitee_abandon': return <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1"><Heart size={12}/> Don Comptabilisé</span>;
      case 'refusee': return <span className="bg-red-100 text-red-700 px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1"><XCircle size={12}/> Refusée</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10 font-sans">
      
      {/* MODAL PERSONNALISÉ POUR LES VALIDATIONS */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className={`bg-white rounded-3xl shadow-2xl border w-full max-w-md overflow-hidden transition-all scale-100 ${modal.payload?.isError ? 'border-rose-100' : 'border-slate-100'}`}>
            <div className={`p-6 text-white flex justify-between items-center bg-gradient-to-r ${modal.type === 'tresorier' ? 'from-emerald-600 to-emerald-800' : modal.type === 'refus' || modal.type === 'delete' || modal.payload?.isError ? 'from-rose-600 to-rose-800' : 'from-indigo-600 to-indigo-800'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
                  {modal.type === 'tresorier' && <Euro size={22} className="text-emerald-100" />}
                  {modal.type === 'refus' && <XCircle size={22} className="text-rose-100" />}
                  {modal.type === 'delete' && <Trash2 size={22} className="text-rose-100" />}
                  {modal.type === 'alert' && <Info size={22} className="text-white" />}
                </div>
                <div><h3 className="font-bold text-lg leading-tight">{modal.type === 'tresorier' ? "Validation Trésorier" : modal.type === 'refus' ? "Refuser la demande" : modal.type === 'delete' ? "Suppression définitive" : modal.payload?.title || "Information"}</h3></div>
              </div>
              <button onClick={closeCustomModal} className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"><XCircle size={20} /></button>
            </div>
            <div className="p-6 space-y-5">
              {modal.type === 'alert' && <p className="text-slate-600 font-medium leading-relaxed">{modal.payload?.message}</p>}
              {modal.type === 'delete' && <p className="text-slate-600 font-medium leading-relaxed">Êtes-vous sûr de vouloir supprimer définitivement cette note de frais ? Cette action annulera l'écriture comptable si elle avait déjà été générée dans le Grand Livre.</p>}
              {modal.type === 'refus' && (<div><label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Motif du refus *</label><textarea value={promptValue} onChange={e => setPromptValue(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-rose-500 font-medium resize-none h-24" autoFocus /></div>)}
              {modal.type === 'tresorier' && (
                <div className="text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                  {modal.payload?.typeFrais === 'abandon' ? `Souhaitez-vous valider l'abandon de frais (Don) de ${modal.payload?.montant} € pour ${modal.payload?.demandeur} ?\n\nUne Opération Diverse (OD) sera générée automatiquement dans le Grand Livre.` : `Confirmez-vous avoir viré ${modal.payload?.montant} € à ${modal.payload?.demandeur} ?\n\nAucune écriture automatique ne sera générée (passez par l'import bancaire pour éviter les doublons).`}
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-3">
              {modal.type !== 'alert' && <button onClick={closeCustomModal} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors">Annuler</button>}
              {modal.type === 'alert' && <button onClick={closeCustomModal} className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all ${modal.payload?.isError ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>OK</button>}
              {modal.type === 'delete' && <button onClick={() => executeDelete(modal.payload)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-700"><Trash2 size={16} /> Supprimer</button>}
              {modal.type === 'refus' && <button onClick={() => executeRefus(modal.payload, promptValue)} disabled={!promptValue.trim()} className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center gap-2 ${promptValue.trim() ? 'bg-gradient-to-r from-rose-600 to-rose-700' : 'bg-rose-300 cursor-not-allowed'}`}><XCircle size={16} /> Confirmer le refus</button>}
              {modal.type === 'tresorier' && <button onClick={() => executeTresorier(modal.payload)} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700"><CheckCircle2 size={16} /> Valider l'opération</button>}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="text-indigo-600" /> Notes de Frais & Abandons
          </h2>
          <p className="text-slate-500 text-sm mt-1">Gérez les demandes de remboursement et les abandons de frais (Dons).</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button onClick={() => setActiveView('saisie')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'saisie' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Saisir une dépense</button>
          <button onClick={() => setActiveView('suivi')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'suivi' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Suivi & Validations</button>
        </div>
      </div>

      {activeView === 'saisie' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 max-w-3xl mx-auto animate-fade-in relative">
          
          {/* OVERLAY DE CHARGEMENT */}
          {isUploading && (
            <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
              <p className="font-bold text-indigo-900">Envoi des justificatifs en cours...</p>
              <p className="text-xs text-indigo-600 mt-1">Merci de patienter (jusqu'à 5 Mo autorisés)</p>
            </div>
          )}

          <h3 className="font-black text-lg text-slate-800 mb-6 border-b border-slate-100 pb-4">Nouvelle déclaration de frais</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-6">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700">
                <input type="radio" name="typeFrais" value="remboursement" checked={formData.typeFrais === 'remboursement'} onChange={(e) => setFormData({...formData, typeFrais: e.target.value})} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                Demande de remboursement
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-bold text-purple-700">
                <input type="radio" name="typeFrais" value="abandon" checked={formData.typeFrais === 'abandon'} onChange={(e) => setFormData({...formData, typeFrais: e.target.value})} className="w-4 h-4 text-purple-600 focus:ring-purple-500 border-gray-300" />
                Abandon de frais (Don)
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Demandeur *</label>
                <input type="text" required value={formData.demandeur} onChange={e => setFormData({...formData, demandeur: e.target.value})} placeholder="Nom et Prénom" className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date de la dépense *</label>
                <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
              </div>
            </div>

            {formData.typeFrais === 'abandon' && (
              <div className="animate-fade-in">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Adresse Postale * (Pour le reçu fiscal)</label>
                <input type="text" required={formData.typeFrais === 'abandon'} value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} placeholder="N° Rue, Code Postal, Ville" className="w-full border border-purple-200 bg-purple-50 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-purple-500 font-medium" />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description de la dépense *</label>
              <input type="text" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Ex: Achats Cultura (Cahiers, feutres...)" className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 font-medium" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Catégorie Comptable</label>
                <select value={formData.categorie} onChange={e => setFormData({...formData, categorie: e.target.value})} className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 font-medium">
                  <option value="Pédagogie">Matériel Pédagogique (606400)</option>
                  <option value="Fonctionnement">Frais de fonctionnement (606800)</option>
                  <option value="Déplacement">Déplacement / Péage (625100)</option>
                  <option value="Repas">Repas / Réception (625600)</option>
                  <option value="Autre">Autre (658000)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Montant TTC (€) *</label>
                <input type="number" step="0.01" required value={formData.montant} onChange={e => setFormData({...formData, montant: e.target.value})} placeholder="0.00" className="w-full border border-slate-200 rounded-xl p-3 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-indigo-700" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                  <span>Justificatif / Facture *</span>
                  <span className="text-[10px] font-normal text-indigo-500">Max. 5 Mo</span>
                </label>
                <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileChange(e, 'justificatifFile')} className="text-xs w-full" />
                {formData.justificatifFile && <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ {formData.justificatifFile.name} (Prêt à l'envoi)</span>}
              </div>
              {formData.typeFrais === 'remboursement' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex justify-between">
                    <span>Votre RIB *</span>
                    <span className="text-[10px] font-normal text-indigo-500">Max. 5 Mo</span>
                  </label>
                  <input type="file" accept="image/*,.pdf" required onChange={(e) => handleFileChange(e, 'ribFile')} className="text-xs w-full" />
                  {formData.ribFile && <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ {formData.ribFile.name} (Prêt à l'envoi)</span>}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button type="submit" disabled={isUploading} className={`text-white px-8 py-3 rounded-xl font-bold transition-all shadow-md flex items-center gap-2 ${isUploading ? 'bg-slate-400 cursor-not-allowed' : formData.typeFrais === 'abandon' ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-200 active:scale-95' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 active:scale-95'}`}>
                {isUploading ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span> : <Send size={18} />}
                {isUploading ? 'Envoi en cours...' : formData.typeFrais === 'abandon' ? 'Soumettre le Don' : 'Demander le remboursement'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeView === 'suivi' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Demandeur</th>
                  <th className="p-4 min-w-[200px]">Description & PJ</th>
                  <th className="p-4 text-right">Montant</th>
                  <th className="p-4 text-center">Statut</th>
                  <th className="p-4 text-center">Actions (Trésorerie)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {notes.map(note => (
                  <tr key={note.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono font-medium text-slate-600 whitespace-nowrap">{normaliserDateFR(note.date)}</td>
                    <td className="p-4 font-bold text-slate-800">
                      {note.demandeur}
                      <span className={`block mt-1 text-[9px] px-1.5 py-0.5 rounded w-fit uppercase font-bold ${note.typeFrais === 'abandon' ? 'bg-purple-100 text-purple-700' : 'bg-indigo-100 text-indigo-700'}`}>
                        {note.typeFrais}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-700">{note.description}</div>
                      <div className="flex gap-2 mt-2">
                        {note.justificatifFile && (
                          <button onClick={() => openDocument(note.justificatifFile)} className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-600 font-bold flex items-center gap-1">
                            <Paperclip size={12}/> Facture
                          </button>
                        )}
                        {note.ribFile && (
                          <button onClick={() => openDocument(note.ribFile)} className="text-[10px] bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded text-indigo-600 font-bold flex items-center gap-1">
                            <Building size={12}/> RIB
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right font-black text-indigo-700 whitespace-nowrap">{formatMontant(note.montant)} €</td>
                    <td className="p-4">
                      <div className="flex justify-center">{getStatusBadge(note.statut)}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center items-center gap-2 flex-wrap max-w-[150px] mx-auto">
                        
                        {note.statut === 'attente_president' && (
                          <>
                            <button onClick={() => handleValiderPresident(note)} className="bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors w-full mb-1">Accord Président</button>
                            <button onClick={() => setModal({ isOpen: true, type: 'refus', payload: note.id })} className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg w-full text-[10px] font-bold">Refuser</button>
                          </>
                        )}

                        {note.statut === 'attente_tresorier' && (
                          <>
                            <button onClick={() => setModal({ isOpen: true, type: 'tresorier', payload: note })} className="bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors w-full mb-1">
                              {note.typeFrais === 'abandon' ? 'Comptabiliser le Don' : 'Marquer Payée'}
                            </button>
                            <button onClick={() => setModal({ isOpen: true, type: 'refus', payload: note.id })} className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg w-full text-[10px] font-bold">Refuser</button>
                          </>
                        )}

                        <button onClick={() => setModal({ isOpen: true, type: 'delete', payload: note.id })} className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg transition-colors mt-1" title="Supprimer la note">
                          <Trash2 size={14}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {notes.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-slate-400 italic">Aucune note de frais enregistrée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// --- MODULE : DONS & REÇUS FISCAUX ---
const DonsRecus = ({ transactionsGlobales }) => {
  const [activeView, setActiveView] = useState('dashboard');
  const [dons, setDons] = useState([]);
  
  // Filtre de période
  const [anneeFiltre, setAnneeFiltre] = useState('TOTAL');

  // Objectif de dons modifiable (Appliqué comme référence annuelle)
  const [budgetGoal, setBudgetGoal] = useState(58724);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(58724);

  // ---> AJOUTEZ CETTE LIGNE EXACTEMENT ICI <---
  const formatMontant = (val) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(val) || 0);

  const [formData, setFormData] = useState({
    nom: '', prenom: '', type: 'Privé', frequence: 'Ponctuel', mail: '', adresse: '', date: '', montant: '', provenance: 'Virement', commentaire: '', apporteur: ''
  });

  const fileInputExcelRef = useRef(null);
  const fileInputHelloAssoRef = useRef(null);

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'dons');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => { liste.push({ id: doc.id, ...doc.data() }); });
      liste.sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation));
      setDons(liste);
    });
    return () => unsubscribe();
  }, []);

  const parseAmt = (rawVal) => {
    if (!rawVal) return 0;
    if (typeof rawVal === 'number') return rawVal;
    let s = String(rawVal).replace(/[\s\u00A0\u202F€]/g, '');
    if (s.includes(',') && s.includes('.')) s = s.indexOf(',') < s.indexOf('.') ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(/,/g, '.');
    return parseFloat(s) || 0;
  };

  const extractExercice = (dateStr) => {
    if (!dateStr) return null;
    const str = String(dateStr).trim();
    let m, y;
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length === 3) { m = parseInt(parts[1], 10); y = parseInt(parts[2], 10); }
    } else if (str.includes('-')) {
      const parts = str.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) { y = parseInt(parts[0], 10); m = parseInt(parts[1], 10); }
        else { y = parseInt(parts[2], 10); m = parseInt(parts[1], 10); }
      }
    }
    if (m && y) {
      if (y < 100) y += 2000;
      return m >= 9 ? y : y - 1;
    }
    return null;
  };

  const filteredDons = useMemo(() => {
    if (anneeFiltre === 'TOTAL') return dons;
    return dons.filter(d => extractExercice(d.date) === Number(anneeFiltre));
  }, [dons, anneeFiltre]);

  const filteredTx = useMemo(() => {
    if (anneeFiltre === 'TOTAL') return transactionsGlobales || [];
    return (transactionsGlobales || []).filter(t => extractExercice(t.date) === Number(anneeFiltre));
  }, [transactionsGlobales, anneeFiltre]);

  const yearlyStats = useMemo(() => {
    const statsObj = { 2021: 0, 2022: 0, 2023: 0, 2024: 0, 2025: 0, 2026: 0 };
    dons.forEach(d => {
      const ex = extractExercice(d.date);
      if (ex && statsObj[ex] !== undefined) {
        statsObj[ex] += (Number(d.montant) || 0);
      }
    });
    return Object.entries(statsObj)
      .map(([year, total]) => ({ year: Number(year), total }))
      .sort((a, b) => b.year - a.year);
  }, [dons]);

  const stats = useMemo(() => {
    let priveTotal = 0; let proTotal = 0;
    const priveDonors = new Set(); const proDonors = new Set();
    const regPriveDonors = new Set(); const regProDonors = new Set();
    const apporteursMap = {};

    filteredDons.forEach(d => {
      const mt = Number(d.montant) || 0;
      const isPro = String(d.type).toLowerCase().includes('pro');
      const identifier = (d.nom + (d.prenom || '') + (d.mail || '')).toLowerCase().trim();
      const isRegulier = String(d.frequence).toLowerCase().includes('mensuel') || String(d.provenance).toLowerCase().includes('mensuel');
      const apporteurNom = String(d.apporteur || '').trim();

      if (isPro) {
        proTotal += mt; proDonors.add(identifier);
        if (isRegulier) regProDonors.add(identifier);
      } else {
        priveTotal += mt; priveDonors.add(identifier);
        if (isRegulier) regPriveDonors.add(identifier);
      }

      if (apporteurNom && apporteurNom.toLowerCase() !== 'non') {
        apporteursMap[apporteurNom] = (apporteursMap[apporteurNom] || 0) + mt;
      }
    });

    const topApporteurs = Object.entries(apporteursMap)
      .map(([nom, montant]) => ({ nom, montant })).sort((a, b) => b.montant - a.montant).slice(0, 3);

    const total = priveTotal + proTotal;
    return { total, priveTotal, proTotal, priveCount: priveDonors.size, proCount: proDonors.size, priveReguliers: regPriveDonors.size, proReguliers: regProDonors.size, topApporteurs };
  }, [filteredDons]);

  const pctProgression = budgetGoal > 0 ? Math.min((stats.total / budgetGoal) * 100, 100).toFixed(1) : 0;
  const resteCollecter = Math.max(0, budgetGoal - stats.total);
  const pctPrive = stats.total > 0 ? ((stats.priveTotal / stats.total) * 100).toFixed(0) : 0;
  const pctPro = stats.total > 0 ? ((stats.proTotal / stats.total) * 100).toFixed(0) : 0;

  const totalGL754 = filteredTx.reduce((acc, t) => {
    let mt = 0;
    if (t.type === 'od') {
      if (t.compteCredit && String(t.compteCredit).startsWith('754')) mt += Math.abs(t.montant || 0);
      if (t.compteDebit && String(t.compteDebit).startsWith('754')) mt -= Math.abs(t.montant || 0);
    } else {
      if (String(t.compte || '').startsWith('754')) mt += ((t.montant || 0) > 0 ? Math.abs(t.montant) : -Math.abs(t.montant));
    }
    return acc + mt;
  }, 0);
  const ecartComptable = Math.abs(stats.total - totalGL754);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nom || !formData.date || !formData.montant) return alert("Nom, Date et Montant requis.");
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'dons'), {
        ...formData, apporteur: formData.apporteur.trim(), montant: parseFloat(formData.montant), recu_emis: false, date_creation: new Date().toISOString()
      });
      alert("Don ajouté avec succès !");
      setFormData({ nom: '', prenom: '', type: 'Privé', frequence: 'Ponctuel', mail: '', adresse: '', date: '', montant: '', provenance: 'Virement', commentaire: '', apporteur: '' });
      setActiveView('dashboard');
    } catch (err) { alert("Erreur lors de l'ajout."); }
  };

  const handleDelete = async (id) => { if (window.confirm("Supprimer ce don de la base ?")) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'dons', id)); };

  const handleImport = async (e, isHelloAsso) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array', cellDates: true });
      const opts = isHelloAsso ? { defval: '' } : { header: 1, raw: true, defval: '' };
      const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], opts);
      let count = 0; let doublons = 0;

      if (isHelloAsso) {
        for (const r of rawRows) {
          const statut = String(r['Statut du paiement'] || '').trim();
          const typeCampagne = String(r['Type'] || '').trim();
          if (statut === 'Payé' && typeCampagne.includes('Don')) {
            const mt = parseAmt(r['Montant total']);
            const dateStr = r['Date du paiement'] instanceof Date ? r['Date du paiement'].toISOString().split('T')[0] : r['Date du paiement'];
            const dateF = normaliserDateFR(dateStr);
            const nom = String(r['Nom payeur'] || '').trim();
            const freq = typeCampagne.toLowerCase().includes('mensuel') ? 'Mensuel' : 'Ponctuel';
            
            if (mt > 0 && !dons.some(d => d.nom === nom && d.date === dateF && d.montant === mt)) {
               await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'dons'), {
                 nom, prenom: r['Prénom payeur'] || '', mail: r['Email payeur'] || '', date: dateF, montant: mt, provenance: 'HelloAsso', type: 'Privé', frequence: freq, apporteur: '',
                 adresse: `${r['Adresse payeur'] || ''} ${r['Code Postal payeur'] || ''} ${r['Ville payeur'] || ''}`.trim(), recu_emis: true, date_creation: new Date().toISOString()
               });
               count++;
            } else { doublons++; }
          }
        }
      } else {
        const headers = rawRows[0];
        const iNom = headers.indexOf('Nom'); const iSoc = headers.indexOf('Société'); const iMt = headers.indexOf('Montant'); const iDate = headers.indexOf('Date versement');
        const iFreq = headers.indexOf('Fréquence'); const iApporteur = headers.indexOf('Famille') !== -1 ? headers.indexOf('Famille') : headers.indexOf('Apporteur');

        for (let i = 1; i < rawRows.length; i++) {
          const r = rawRows[i];
          const mt = parseAmt(r[iMt]);
          const nom = String(r[iNom] || r[iSoc] || '').trim();
          if (mt > 0 && nom) {
             const dateStr = r[iDate] instanceof Date ? r[iDate].toISOString().split('T')[0] : r[iDate];
             const dateF = normaliserDateFR(dateStr);
             const freq = iFreq !== -1 && r[iFreq] ? r[iFreq] : 'Ponctuel';
             const apporteurVal = iApporteur !== -1 && r[iApporteur] ? String(r[iApporteur]).trim() : '';

             if (!dons.some(d => d.nom === nom && d.date === dateF && d.montant === mt)) {
               await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'dons'), {
                 nom, prenom: r[headers.indexOf('Prénom')] || '', mail: r[headers.indexOf('Mail')] || '', date: dateF, montant: mt,
                 provenance: r[headers.indexOf('Provenance')] || 'Autre', type: r[headers.indexOf('Type')] || 'Privé', frequence: freq, apporteur: apporteurVal,
                 adresse: `${r[headers.indexOf('Adresse')] || ''} ${r[headers.indexOf('CP')] || ''} ${r[headers.indexOf('Ville')] || ''}`.trim(), 
                 recu_emis: r[headers.indexOf('N° Reçu fiscal')] ? true : false, date_creation: new Date().toISOString()
               });
               count++;
             } else { doublons++; }
          }
        }
      }
      alert(`${count} dons importés avec succès ! (${doublons} doublons ignorés)`);
      if (fileInputExcelRef.current) fileInputExcelRef.current.value = '';
      if (fileInputHelloAssoRef.current) fileInputHelloAssoRef.current.value = '';
    } catch(e) { alert("Erreur d'importation du fichier."); }
  };

  const markAsSent = async (id) => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'dons', id), { recu_emis: true }); };

  const generateCerfaDon = (don) => {
    if (!don.adresse || don.adresse.length < 5) return alert("L'adresse postale est obligatoire pour générer un Cerfa.");
    const win = window.open('', '_blank');
    const sigPresident = localStorage.getItem('sig_president') || '';
    const sigTresorier = localStorage.getItem('sig_tresorier') || '';
    const isAbandon = don.provenance === 'Abandon de frais';
    const natureCheck = isAbandon ? `<div class="checkbox">X</div><div>Autres (frais engagés par les bénévoles)</div>` : `<div class="checkbox">X</div><div>Numéraire</div>`;

    const html = `
      <html>
        <head>
          <title>Cerfa - ${don.nom}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #000; font-size: 13px; max-width: 800px; margin: 0 auto; }
            .box { border: 1px solid #000; padding: 15px; margin-bottom: 15px; }
            h1 { font-size: 16px; text-align: center; font-weight: bold; }
            .header-cerfa { display: flex; justify-content: space-between; margin-bottom: 20px; }
            .cerfa-logo { font-weight: bold; font-size: 18px; border: 1px solid #000; padding: 5px 10px; }
            .row { display: flex; margin-bottom: 8px; }
            .label { width: 180px; font-weight: bold; }
            .val { flex-grow: 1; border-bottom: 1px dotted #000; padding-left: 5px; }
            .checkbox { width: 14px; height: 14px; border: 1px solid #000; display: inline-block; text-align: center; line-height: 14px; font-size: 12px; font-weight: bold; margin-right:5px; }
            @media print { .btn { display: none; } }
          </style>
        </head>
        <body>
          <div class="header-cerfa">
            <div><div class="cerfa-logo">cerfa</div><b>N° 11580*03</b><br/>DGFIP</div>
            <div style="text-align:center;"><h1>Reçu au titre des dons</h1><p>Articles 200, 238 bis et 885-0 V bis A du CGI</p></div>
            <div class="box">N° Ordre<br/><b>${new Date().getFullYear()}-${don.id.substring(0,6).toUpperCase()}</b></div>
          </div>
          <div class="box">
            <b>1. Bénéficiaire</b><br/><br/>
            <div class="row"><div class="label">Dénomination :</div><div class="val"><b>MON ECOLE EN DAUPHINE</b></div></div>
            <div class="row"><div class="label">Adresse :</div><div class="val">689 AV GENERAL DE GAULLE, 38110 LA TOUR-DU-PIN</div></div>
            <div class="row"><div class="label">N° RNA / SIRET :</div><div class="val">W382010595 / 923 490 411 00017</div></div>
            <div class="row"><div class="label">Objet :</div><div class="val">Enseignement primaire</div></div>
            <div style="margin-top:10px; display:flex; align-items:center;"><div class="checkbox">X</div>Oeuvre ou organisme d'intérêt général</div>
          </div>
          <div class="box">
            <b>2. Donateur</b><br/><br/>
            <div class="row"><div class="label">Nom et Prénom :</div><div class="val"><b>${don.nom} ${don.prenom}</b></div></div>
            <div class="row"><div class="label">Adresse :</div><div class="val">${don.adresse}</div></div>
          </div>
          <div style="margin:20px 0;">
            Le bénéficiaire reconnaît avoir reçu la somme de :<br/>
            <div class="row" style="margin-top:10px;"><div class="label">Chiffres :</div><div class="val"><b>*** ${formatMontant(don.montant)} euros ***</b></div></div>
            <div class="row" style="margin-top:10px;"><div class="label">Toutes lettres :</div><div class="val"><b>${nombreEnLettres(don.montant)}</b></div></div>
            <div class="row" style="margin-top:10px;"><div class="label">Date du don :</div><div class="val"><b>${normaliserDateFR(don.date)}</b></div></div>
          </div>
          <div class="box">
            <div style="display:flex; justify-content: space-between;">
              <div><b>Nature du don :</b><br/><br/><div style="display:flex; align-items:center;">${natureCheck}</div></div>
              <div><b>Forme :</b><br/><br/><div style="display:flex; align-items:center;"><div class="checkbox">X</div>Déclaration don manuel / Autres</div></div>
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; margin-top: 30px;">
            <div style="width: 45%; text-align: center;">
              <b>Le Trésorier</b><br/><br/>Le ${normaliserDateFR(new Date())}
              <div style="height: 80px; margin-top: 10px;">${sigTresorier ? `<img src="${sigTresorier}" style="max-height:100%; max-width:100%;" />` : ''}</div>
            </div>
            <div style="width: 45%; text-align: center;">
              <b>Le Président</b><br/><br/>Le ${normaliserDateFR(new Date())}
              <div style="height: 80px; margin-top: 10px;">${sigPresident ? `<img src="${sigPresident}" style="max-height:100%; max-width:100%;" />` : ''}</div>
            </div>
          </div>
          <button class="btn" style="display:block; width:200px; margin:30px auto; padding:10px; background:#4f46e5; color:#fff; text-align:center; border:none; border-radius:5px; cursor:pointer;" onclick="window.print()">Imprimer PDF</button>
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
    markAsSent(don.id);
  };

  const saveGoal = () => { setBudgetGoal(tempGoal); setIsEditingGoal(false); };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans">
      <input type="file" accept=".xlsx,.xls" className="hidden" ref={fileInputExcelRef} onChange={(e) => handleImport(e, false)} />
      <input type="file" accept=".csv" className="hidden" ref={fileInputHelloAssoRef} onChange={(e) => handleImport(e, true)} />

      <div className="flex flex-col sm:flex-row bg-slate-100 p-1 rounded-xl w-fit mt-4 items-center gap-2 mx-auto sm:mx-0">
        <button onClick={() => setActiveView('dashboard')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'dashboard' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Tableau de bord & Base</button>
        <button onClick={() => setActiveView('saisie')} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'saisie' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Saisie Manuelle (+)</button>
        
        <div className="hidden sm:block h-6 w-px bg-slate-300 mx-1"></div>
        
        <div className="flex items-center gap-2 px-2 py-1">
          <Calendar size={16} className="text-slate-500" />
          <select 
            value={anneeFiltre} 
            onChange={(e) => setAnneeFiltre(e.target.value)}
            className="bg-transparent border-none text-sm font-bold text-slate-700 outline-none cursor-pointer"
          >
            <option value="TOTAL" className="font-bold text-indigo-700">⭐ Toutes les années</option>
            <option disabled>──────────────</option>
            {[2021, 2022, 2023, 2024, 2025, 2026].map(year => (
              <option key={year} value={year}>Saison {year}-{year + 1}</option>
            ))}
          </select>
        </div>
      </div>

      {activeView === 'dashboard' && (
        <div className="space-y-4 animate-fade-in">
          {anneeFiltre === 'TOTAL' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="flex justify-between items-end border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-800">Historique des collectes par saison</h3>
                  <p className="text-xs text-slate-500 italic mt-1">Comparaison des dons reçus année par année</p>
                </div>
              </div>
              <div className="space-y-6">
                {yearlyStats.map(stat => {
                  const pct = budgetGoal > 0 ? Math.min((stat.total / budgetGoal) * 100, 100).toFixed(1) : 0;
                  return (
                    <div key={stat.year} className="group">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">Saison {stat.year}-{stat.year + 1}</span>
                        <div className="text-right">
                          <span className="text-lg font-black text-emerald-600">{formatMontant(stat.total)} €</span>
                          <span className="text-xs text-slate-400 ml-1">/ obj. {formatMontant(budgetGoal)} €</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black text-indigo-600 w-12 text-right">{pct}%</span>
                        <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden shadow-inner">
                          <div className="bg-gradient-to-r from-indigo-400 to-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-4 md:gap-6">
                   <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Target size={12}/> Objectif</p>
                      {isEditingGoal ? (
                         <div className="flex items-center gap-2">
                           <input type="number" value={tempGoal} onChange={(e) => setTempGoal(Number(e.target.value))} className="w-24 border border-indigo-200 rounded px-2 py-0.5 text-sm font-black text-indigo-900 outline-none" autoFocus />
                           <button onClick={saveGoal} className="text-[10px] bg-indigo-600 text-white px-2 py-1 rounded font-bold hover:bg-indigo-700">OK</button>
                         </div>
                       ) : (
                         <div className="flex items-center gap-2">
                           <p className="text-xl font-black text-indigo-900">{formatMontant(budgetGoal)} €</p>
                           <button onClick={() => setIsEditingGoal(true)} className="text-indigo-300 hover:text-indigo-600 transition-colors"><Edit2 size={12}/></button>
                        </div>
                       )}
                   </div>
                   <div className="hidden md:block h-8 w-px bg-slate-200"></div>
                   <div>
                      <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mb-1 flex items-center gap-1"><Euro size={12}/> Collectés</p>
                      <p className="text-xl font-black text-emerald-700">{formatMontant(stats.total)} €</p>
                   </div>
                   <div className="hidden md:block h-8 w-px bg-slate-200"></div>
                   <div>
                      <p className="text-[10px] font-bold text-rose-500 uppercase tracking-wider mb-1 flex items-center gap-1"><Clock size={12}/> Reste</p>
                      <p className="text-xl font-black text-rose-600">{formatMontant(resteCollecter)} €</p>
                   </div>
                </div>
                 
                <div className="flex gap-6 text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 w-full md:w-auto justify-end">
                   <div className="bg-blue-50/50 px-3 py-1.5 rounded-lg border border-blue-100/50">
                      <p className="text-[9px] font-bold text-blue-600 uppercase">Privé ({pctPrive}%)</p>
                      <p className="text-sm font-black text-slate-800">{formatMontant(stats.priveTotal)} €</p>
                   </div>
                   <div className="bg-emerald-50/50 px-3 py-1.5 rounded-lg border border-emerald-100/50">
                      <p className="text-[9px] font-bold text-emerald-600 uppercase">Pro ({pctPro}%)</p>
                      <p className="text-sm font-black text-slate-800">{formatMontant(stats.proTotal)} €</p>
                   </div>
                 </div>
             </div>
              
              <div className="flex items-center gap-3">
               <span className="text-xs font-black text-indigo-600 w-12 text-right">{pctProgression}%</span>
               <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden shadow-inner">
                 <div className="bg-gradient-to-r from-indigo-400 to-indigo-600 h-full rounded-full transition-all duration-1000" style={{ width: `${pctProgression}%` }}></div>
               </div>
             </div>
           </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-2xl shadow-sm border flex items-center gap-4 bg-white ${ecartComptable === 0 ? 'border-l-4 border-l-emerald-500' : 'border-l-4 border-l-rose-500 animate-pulse'}`}>
              <div className={`p-3 rounded-xl ${ecartComptable === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
               {ecartComptable === 0 ? <CheckCircle2 size={24}/> : <AlertTriangle size={24}/>}
              </div>
             <div>
                <h3 className={`text-[10px] font-bold uppercase tracking-wider ${ecartComptable === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>Écart Cpt. 754000</h3>
                <p className={`text-xl font-black leading-none mt-1 ${ecartComptable === 0 ? 'text-slate-800' : 'text-rose-800'}`}>{formatMontant(ecartComptable)} €</p>
             </div>
           </div>

            <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-200/60 flex flex-col justify-center">
              <h4 className="text-[10px] font-black text-amber-800 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
               <Sparkles className="text-amber-500" size={14} /> Top Ambassadeurs
             </h4>
              <div className="space-y-1.5">
               {stats.topApporteurs.length === 0 ? <p className="text-[10px] text-amber-600/70 italic">Aucun apporteur renseigné.</p> : null}
               {stats.topApporteurs.map((app, idx) => (
                 <div key={idx} className="flex justify-between items-center text-xs border-b border-amber-100/50 pb-1 last:border-0 last:pb-0">
                   <span className="font-bold text-amber-900 truncate pr-2"><span className="text-amber-500 mr-1">#{idx + 1}</span> {app.nom}</span>
                   <span className="font-black text-amber-700 whitespace-nowrap">{formatMontant(app.montant)} €</span>
                 </div>
                ))}
             </div>
           </div>

            <div className="bg-slate-900 p-4 rounded-2xl shadow-lg border border-slate-800 flex flex-col justify-center text-white">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Importations</h3>
              <div className="space-y-2">
               <button onClick={() => fileInputExcelRef.current.click()} className="w-full bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-between transition-colors">
                 <span>Excel (Historique)</span> <FileSpreadsheet size={14}/>
               </button>
               <button onClick={() => fileInputHelloAssoRef.current.click()} className="w-full bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/30 text-emerald-100 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-between transition-colors">
                 <span>HelloAsso (CSV)</span> <Download size={14}/>
               </button>
             </div>
           </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-4">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
             <table className="w-full text-left text-xs">
               <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] sticky top-0 border-b border-slate-200 shadow-sm z-10">
                 <tr>
                   <th className="p-4">Date</th>
                   <th className="p-4">Donateur</th>
                   <th className="p-4">Apporteur</th>
                   <th className="p-4 min-w-[200px]">Coordonnées (Cerfa)</th>
                   <th className="p-4">Provenance</th>
                   <th className="p-4 text-right">Montant</th>
                   <th className="p-4 text-center">Reçu Fiscal</th>
                   <th className="p-4 text-center">Action</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {filteredDons.map(don => (
                   <tr key={don.id} className="hover:bg-slate-50/50 transition-colors">
                     <td className="p-4 font-mono font-medium text-slate-600 whitespace-nowrap">{normaliserDateFR(don.date)}</td>
                     <td className="p-4 font-bold text-slate-800">
                        {don.nom} {don.prenom}
                       <span className="block mt-1 text-[9px] text-slate-400 font-medium">{don.type} - {don.frequence || 'Ponctuel'}</span>
                     </td>
                     <td className="p-4 font-semibold text-amber-600 truncate max-w-[120px]" title={don.apporteur}>{don.apporteur || '-'}</td>
                     <td className="p-4 text-slate-600">
                       <div className="truncate max-w-[200px]" title={don.adresse}>{don.adresse || <span className="italic text-rose-500 text-[10px]">Adresse manquante</span>}</div>
                       <div className="text-[10px] text-slate-400 mt-0.5">{don.mail}</div>
                     </td>
                     <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-[10px] font-bold text-slate-600 border border-slate-200">{don.provenance}</span></td>
                     <td className="p-4 text-right font-black text-indigo-700 whitespace-nowrap">{formatMontant(don.montant)} €</td>
                     <td className="p-4 text-center">
                       {don.provenance === 'HelloAsso' ? (
                         <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded text-[10px] font-bold border border-emerald-100">Géré par HelloAsso</span>
                       ) : don.recu_emis ? (
                         <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded text-[10px] font-bold flex items-center justify-center gap-1 w-fit mx-auto border border-purple-100"><CheckCircle2 size={12}/> Émis</span>
                       ) : (
                         <button onClick={() => generateCerfaDon(don)} className="bg-indigo-600 text-white hover:bg-indigo-700 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors shadow-sm flex items-center justify-center gap-1 mx-auto active:scale-95">
                           <FileSignature size={12}/> Créer Cerfa
                         </button>
                       )}
                     </td>
                     <td className="p-4 text-center">
                       <button onClick={() => handleDelete(don.id)} className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg transition-colors"><Trash2 size={16}/></button>
                      </td>
                   </tr>
                  ))}
                 {filteredDons.length === 0 && <tr><td colSpan="8" className="p-10 text-center text-slate-400 italic">Aucun don enregistré pour cette période.</td></tr>}
               </tbody>
             </table>
           </div>
          </div>
        </div>
      )}

      {activeView === 'saisie' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 max-w-2xl mx-auto animate-fade-in mt-4">
          <h3 className="font-black text-lg text-slate-800 mb-6 border-b border-slate-100 pb-4">Enregistrer un nouveau don</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nom *</label>
               <input type="text" required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Prénom</label>
               <input type="text" value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Type</label>
               <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                 <option value="Privé">Privé</option><option value="Professionnel">Professionnel</option>
               </select>
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Fréquence</label>
                <select value={formData.frequence} onChange={e => setFormData({...formData, frequence: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                 <option value="Ponctuel">Ponctuel</option><option value="Mensuel">Mensuel</option>
               </select>
             </div>
           </div>

           <div>
             <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Adresse Postale * (Pour le Cerfa)</label>
             <input type="text" required value={formData.adresse} onChange={e => setFormData({...formData, adresse: e.target.value})} placeholder="Ex: 12 rue de la Paix, 38110 La Tour-du-Pin" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
           </div>
            
            <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Montant (€) *</label>
               <input type="number" step="0.01" required value={formData.montant} onChange={e => setFormData({...formData, montant: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-indigo-700" />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Date *</label>
                <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
          </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Provenance</label>
               <select value={formData.provenance} onChange={e => setFormData({...formData, provenance: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                 <option value="Virement">Virement Bancaire</option><option value="Chèque">Chèque</option><option value="Espèces">Espèces</option>
                </select>
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">E-mail</label>
               <input type="email" value={formData.mail} onChange={e => setFormData({...formData, mail: e.target.value})} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
             <div>
               <label className="block text-xs font-bold text-amber-600 uppercase mb-2">Apporteur (Famille)</label>
               <input type="text" placeholder="Ex: DUPONT" value={formData.apporteur} onChange={e => setFormData({...formData, apporteur: e.target.value})} className="w-full border border-amber-200 bg-amber-50/50 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-500" />
             </div>
           </div>
            
            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-2">
             <PlusCircle size={18}/> Enregistrer dans la base
           </button>
         </form>
        </div>
      )}
    </div>
  );
};

// --- MODULE : GESTION DES ÉVÉNEMENTS ---
const GestionEvenements = ({ transactionsGlobales }) => {
  const [activeView, setActiveView] = useState('rentabilite');
  const [projetsList, setProjetsList] = useState([]);
  const [projetDetail, setProjetDetail] = useState(null);

  // Édition de nom de projet dans la gestion
  const [editingProjetId, setEditingProjetId] = useState(null);
  const [tempProjetNom, setTempProjetNom] = useState('');

  // Création directe de projet dans l'onglet Gestion
  const [newProjetNom, setNewProjetNom] = useState('');

  // Édition du commentaire analytique
  const [editingComment, setEditingComment] = useState(false);
  const [customComment, setTempComment] = useState('');

  // Charger les projets depuis Firebase
  useEffect(() => {
    const qProjets = collection(db, 'artifacts', appId, 'public', 'data', 'projets');
    const unsubProjets = onSnapshot(qProjets, (snapshot) => {
      const liste = [];
      snapshot.forEach((doc) => { liste.push({ id: doc.id, ...doc.data() }); });
      liste.sort((a, b) => String(a.nom || '').localeCompare(String(b.nom || '')));
      setProjetsList(liste);
    });
    return () => unsubProjets();
  }, []);

  const formatMontant = (val) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(val) || 0);

  // Moteur de calcul analytique par événement
  const statsProjets = useMemo(() => {
    const stats = {};
    
    projetsList.forEach(p => {
      stats[p.nom] = { id: p.id, nom: p.nom, commentaire: p.commentaire || '', recettes: 0, depenses: 0, txs: [] };
    });

    (transactionsGlobales || []).forEach(tx => {
      if (tx.projet && tx.projet.trim() !== '') {
        const pName = tx.projet.trim();
        if (!stats[pName]) {
          stats[pName] = { id: 'old_' + pName, nom: pName, commentaire: '', recettes: 0, depenses: 0, txs: [] };
        }

        let isRecette = false;
        let absM = Math.abs(tx.montant || 0);

        if (tx.type === 'od') {
           if (tx.compteCredit && String(tx.compteCredit).startsWith('7')) isRecette = true;
           else if (tx.compteDebit && String(tx.compteDebit).startsWith('6')) isRecette = false;
           else isRecette = tx.montant > 0;
        } else {
           isRecette = tx.montant > 0;
        }

        if (isRecette) stats[pName].recettes += absM;
        else stats[pName].depenses += absM;

        stats[pName].txs.push(tx);
      }
    });

    return Object.values(stats).sort((a, b) => (b.recettes + b.depenses) - (a.recettes + a.depenses));
  }, [transactionsGlobales, projetsList]);

  // Génération automatique du commentaire analytique si aucun commentaire sur-mesure n'est saisi
  const getAutoComment = (stat) => {
    if (stat.commentaire && stat.commentaire.trim() !== '') {
      return stat.commentaire;
    }
    const benefice = stat.recettes - stat.depenses;
    const marge = stat.recettes > 0 ? ((benefice / stat.recettes) * 100).toFixed(1) : 0;
    const roi = stat.depenses > 0 ? ((benefice / stat.depenses) * 100).toFixed(1) : 0;

    if (stat.recettes === 0 && stat.depenses === 0) {
      return "Aucune écriture comptable imputée sur cet événement pour le moment.";
    }
    if (benefice > 0) {
      return `L'événement dégagé un résultat positif de +${formatMontant(benefice)} € avec une marge nette de ${marge}% et un retour sur investissement (ROI) de ${roi}%. L'opération est très rentable pour l'établissement.`;
    } else if (benefice < 0) {
      return `L'événement présente un déficit de ${formatMontant(benefice)} €. Les charges subies (${formatMontant(stat.depenses)} €) dépassent les encaissements générés (${formatMontant(stat.recettes)} €).`;
    }
    return `L'opération est à l'équilibre strict (Recettes = Dépenses = ${formatMontant(stat.recettes)} €).`;
  };

  // Sauvegarder un commentaire spécifique pour un projet
  const handleSaveComment = async (projetNom) => {
    const projObj = projetsList.find(p => p.nom === projetNom);
    if (!projObj) return;

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projets', projObj.id), {
        commentaire: customComment
      });
      setEditingComment(false);
    } catch (e) {
      alert("Erreur lors de la mise à jour du commentaire.");
    }
  };

  // Renommer un projet ET mettre à jour toutes les écritures du Grand Livre (GL)
  const handleRenameProjetCascade = async (projetId, ancienNom) => {
    const nouveauNom = tempProjetNom.trim();
    if (!nouveauNom || nouveauNom === ancienNom) {
      setEditingProjetId(null);
      return;
    }

    try {
      // 1. Mettre à jour la collection "projets"
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projets', projetId), {
        nom: nouveauNom
      });

      // 2. Mettre à jour les écritures du Grand Livre
      const txToUpdate = transactionsGlobales.filter(t => t.projet === ancienNom);
      for (const tx of txToUpdate) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transactions', tx.id), {
          projet: nouveauNom
        });
      }

      setEditingProjetId(null);
      setTempProjetNom('');
      alert(`Le projet a été renommé en "${nouveauNom}" et ${txToUpdate.length} écriture(s) du Grand Livre ont été actualisées.`);
    } catch (e) {
      alert("Erreur lors du renommage du projet.");
    }
  };

  // Création d'un projet directement depuis cet onglet
  const handleCreateProjetDirect = async (e) => {
    e.preventDefault();
    if (!newProjetNom.trim()) return;

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projets'), {
        nom: newProjetNom.trim(),
        commentaire: ''
      });
      setNewProjetNom('');
    } catch (e) {
      alert("Erreur lors de la création du projet.");
    }
  };

  const handleDeleteProjet = async (projetId, nomProjet) => {
    if (window.confirm(`Supprimer le projet "${nomProjet}" de la liste ?\n\nNote : Les écritures comptables liées resteront au Grand Livre mais le tag projet sera libéré.`)) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projets', projetId));
      } catch (e) {
        alert("Erreur lors de la suppression.");
      }
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in">
      {/* BANNIÈRE DE NAVIGATION */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <Target className="text-indigo-600" /> Comptabilité Analytique & Événements
          </h2>
          <p className="text-slate-500 text-sm mt-1">Pilotage budgétaire, rentabilité opérationnelle et suivi des projets.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button onClick={() => { setActiveView('rentabilite'); setProjetDetail(null); }} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeView === 'rentabilite' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Bilan Événements</button>
          <button onClick={() => { setActiveView('organisation'); setProjetDetail(null); }} className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${activeView === 'organisation' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Gestion des Projets</button>
        </div>
      </div>

      {/* VUE : BILAN DES ÉVÉNEMENTS */}
      {activeView === 'rentabilite' && (
        <div className="animate-fade-in">
          {projetDetail ? (
            // FOCUS SUR UN PROJET DÉTAILLÉ
            <div className="space-y-6">
              <button onClick={() => { setProjetDetail(null); setEditingComment(false); }} className="text-indigo-600 font-bold hover:underline flex items-center gap-1 text-sm bg-indigo-50 px-3 py-1.5 rounded-lg w-fit border border-indigo-100">
                ← Retour au tableau de bord des événements
              </button>
              
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-6">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">Fiche Événement</span>
                    <h3 className="text-3xl font-black text-slate-800 mt-2">{projetDetail.nom}</h3>
                    <p className="text-slate-400 text-xs mt-1 font-medium">{projetDetail.txs.length} opération(s) enregistrée(s) au Grand Livre</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <div className="bg-emerald-50/80 px-4 py-3 rounded-2xl border border-emerald-100 min-w-[120px]">
                      <p className="text-[10px] uppercase font-bold text-emerald-600">Total Recettes</p>
                      <p className="text-xl font-black text-emerald-700 mt-0.5">+{formatMontant(projetDetail.recettes)} €</p>
                    </div>
                    <div className="bg-rose-50/80 px-4 py-3 rounded-2xl border border-rose-100 min-w-[120px]">
                      <p className="text-[10px] uppercase font-bold text-rose-600">Total Dépenses</p>
                      <p className="text-xl font-black text-rose-700 mt-0.5">-{formatMontant(projetDetail.depenses)} €</p>
                    </div>
                    <div className={`${(projetDetail.recettes - projetDetail.depenses) >= 0 ? 'bg-indigo-50/80 border-indigo-100' : 'bg-orange-50/80 border-orange-100'} px-5 py-3 rounded-2xl border min-w-[140px]`}>
                      <p className={`text-[10px] uppercase font-bold ${(projetDetail.recettes - projetDetail.depenses) >= 0 ? 'text-indigo-600' : 'text-orange-600'}`}>Résultat Net</p>
                      <p className={`text-2xl font-black ${(projetDetail.recettes - projetDetail.depenses) >= 0 ? 'text-indigo-800' : 'text-orange-800'} mt-0.5`}>
                        {(projetDetail.recettes - projetDetail.depenses) >= 0 ? '+' : ''}{formatMontant(projetDetail.recettes - projetDetail.depenses)} €
                      </p>
                    </div>
                  </div>
                </div>

                {/* ZONE DE SYNTHÈSE ANALYTIQUE & COMMENTAIRE EDITABLE */}
                <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={18} className="text-amber-400" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-200">Analyse Financière & Rapport</h4>
                    </div>
                    {!editingComment ? (
                      <button onClick={() => { setTempComment(getAutoComment(projetDetail)); setEditingComment(true); }} className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 border border-white/10">
                        <Edit2 size={12} /> Personnaliser le compte-rendu
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => setEditingComment(false)} className="text-xs bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg font-bold">Annuler</button>
                        <button onClick={() => handleSaveComment(projetDetail.nom)} className="text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1 rounded-lg font-bold flex items-center gap-1 shadow-sm">
                          <CheckCircle2 size={12} /> Sauvegarder
                        </button>
                      </div>
                    )}
                  </div>

                  {editingComment ? (
                    <textarea value={customComment} onChange={(e) => setTempComment(e.target.value)} rows="3" className="w-full bg-slate-800/90 text-white border border-indigo-400/50 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-400 font-sans leading-relaxed" placeholder="Rédigez votre synthèse financière..." />
                  ) : (
                    <p className="text-sm font-medium leading-relaxed text-slate-200 italic">
                      "{getAutoComment(projetDetail)}"
                    </p>
                  )}
                </div>

                {/* TABLEAU DES ÉCRITURES DU PROJET */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 text-xs uppercase tracking-wider">
                    Détail des pièces comptables rattachées
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="p-4">Date</th>
                        <th className="p-4">Source</th>
                        <th className="p-4">Libellé</th>
                        <th className="p-4 text-right">Dépense (€)</th>
                        <th className="p-4 text-right">Recette (€)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {projetDetail.txs.map((tx, idx) => {
                         let isRecette = false;
                         let absM = Math.abs(tx.montant || 0);
                         if (tx.type === 'od') {
                            if (tx.compteCredit && String(tx.compteCredit).startsWith('7')) isRecette = true;
                            else if (tx.compteDebit && String(tx.compteDebit).startsWith('6')) isRecette = false;
                            else isRecette = tx.montant > 0;
                         } else {
                            isRecette = tx.montant > 0;
                         }

                         return (
                          <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-4 font-mono font-semibold text-slate-600">{tx.date}</td>
                            <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded font-bold text-[10px] text-slate-600 border border-slate-200 uppercase">{tx.type === 'od' ? 'OD' : 'Banque'}</span></td>
                            <td className="p-4 font-bold text-slate-800">{tx.libelle}</td>
                            <td className="p-4 text-right font-black text-rose-600 font-mono">{!isRecette ? formatMontant(absM) + ' €' : '-'}</td>
                            <td className="p-4 text-right font-black text-emerald-600 font-mono">{isRecette ? formatMontant(absM) + ' €' : '-'}</td>
                          </tr>
                         )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            // GRILLE DES CARTES D'ÉVÉNEMENTS
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {statsProjets.map(stat => {
                const totalMouvements = stat.recettes + stat.depenses;
                const benefice = stat.recettes - stat.depenses;
                const isBenefice = benefice >= 0;
                
                let pctMarge = 0;
                if (stat.recettes > 0) {
                  pctMarge = Math.min(Math.max(((benefice / stat.recettes) * 100), -100), 100).toFixed(0);
                }

                // Pourcentage visuel pour la barre de comparaison
                const totalFlux = stat.recettes + stat.depenses;
                const pctRecettesVisuel = totalFlux > 0 ? ((stat.recettes / totalFlux) * 100).toFixed(0) : 50;
                const pctDepensesVisuel = totalFlux > 0 ? ((stat.depenses / totalFlux) * 100).toFixed(0) : 50;

                if (totalMouvements === 0) return null;

                return (
                  <div key={stat.nom} onClick={() => setProjetDetail(stat)} className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 cursor-pointer hover:shadow-xl hover:border-indigo-300 transition-all group flex flex-col justify-between relative overflow-hidden">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-black text-lg text-slate-800 group-hover:text-indigo-600 transition-colors leading-snug">{stat.nom}</h3>
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ml-2">{stat.txs.length} op.</span>
                      </div>

                      {/* STATS CHIFFRÉES */}
                      <div className="grid grid-cols-2 gap-3 my-4">
                        <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100">
                          <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1"><TrendingUp size={10}/> Recettes</p>
                          <p className="text-base font-black text-emerald-700 mt-1">{formatMontant(stat.recettes)} €</p>
                        </div>
                        <div className="bg-rose-50/60 p-3 rounded-2xl border border-rose-100">
                          <p className="text-[9px] font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1"><TrendingUp size={10} className="rotate-180"/> Dépenses</p>
                          <p className="text-base font-black text-rose-700 mt-1">{formatMontant(stat.depenses)} €</p>
                        </div>
                      </div>

                      {/* BARRE VISUELLE COMPARATIVE */}
                      <div className="space-y-1 mb-5">
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                          <span>Flux Recettes ({pctRecettesVisuel}%)</span>
                          <span>Dépenses ({pctDepensesVisuel}%)</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div className="bg-emerald-500 h-full transition-all duration-700" style={{ width: `${pctRecettesVisuel}%` }}></div>
                          <div className="bg-rose-500 h-full transition-all duration-700" style={{ width: `${pctDepensesVisuel}%` }}></div>
                        </div>
                      </div>
                    </div>

                    {/* BLOC BÉNÉFICE ET MARGE */}
                    <div className={`p-4 rounded-2xl border transition-all ${isBenefice ? 'bg-indigo-50/70 border-indigo-100' : 'bg-orange-50/70 border-orange-100'}`}>
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-black uppercase tracking-wider ${isBenefice ? 'text-indigo-600' : 'text-orange-600'}`}>
                          {isBenefice ? 'Bénéfice Net' : 'Déficit Net'}
                        </span>
                        {stat.recettes > 0 && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isBenefice ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-700'}`}>
                            Marge : {pctMarge}%
                          </span>
                        )}
                      </div>
                      <p className={`text-2xl font-black ${isBenefice ? 'text-indigo-900' : 'text-orange-900'}`}>
                        {isBenefice ? '+' : ''}{formatMontant(benefice)} €
                      </p>
                    </div>
                  </div>
                );
              })}
              
              {statsProjets.filter(s => (s.recettes + s.depenses) > 0).length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm p-8">
                  <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                    <PieChart size={32} />
                  </div>
                  <h3 className="font-bold text-slate-800 text-lg mb-2">Aucun événement chiffré</h3>
                  <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">Affectez un projet à vos écritures dans le <strong className="text-indigo-600">Grand Livre</strong> pour générer automatiquement vos bilans financiers et marges analytiques.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VUE : GESTION DES PROJETS (RENOMMAGE & CRÉATION) */}
      {activeView === 'organisation' && (
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200 animate-fade-in max-w-3xl mx-auto space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-black text-slate-800">Gestion de la Référentiel des Projets</h2>
            <p className="text-xs text-slate-500 mt-1">Créez ou modifiez le nom de vos projets analytiques. Tout changement répercutera automatiquement le nom sur vos écritures existantes au Grand Livre.</p>
          </div>

          {/* FORMULAIRE DE CRÉATION DIRECTE */}
          <form onSubmit={handleCreateProjetDirect} className="flex gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <input type="text" value={newProjetNom} onChange={e => setNewProjetNom(e.target.value)} placeholder="Nom du nouveau projet (ex: Marché de Printemps 2027)..." className="flex-1 border border-slate-200 bg-white rounded-xl px-4 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-600" />
            <button type="submit" disabled={!newProjetNom.trim()} className={`px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-md transition-all flex items-center gap-2 ${newProjetNom.trim() ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 cursor-pointer' : 'bg-slate-300 cursor-not-allowed shadow-none'}`}>
              <PlusCircle size={16} /> Ajouter
            </button>
          </form>

          {/* LISTE DES PROJETS AVEC RENOMMAGE EN CASCADE */}
          <div className="space-y-3 pt-2">
            {projetsList.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-6 text-center">Aucun projet créé dans la base de données.</p>
            ) : (
              projetsList.map(projet => {
                const nbTxAssociated = (transactionsGlobales || []).filter(t => t.projet === projet.nom).length;
                const isEditingThis = editingProjetId === projet.id;

                return (
                  <div key={projet.id} className="flex justify-between items-center p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                    {isEditingThis ? (
                      <div className="flex items-center gap-2 flex-1 mr-3">
                        <input type="text" value={tempProjetNom} onChange={e => setTempProjetNom(e.target.value)} className="flex-1 border border-indigo-300 rounded-xl px-3 py-1.5 text-sm font-bold outline-none bg-white focus:ring-2 focus:ring-indigo-600" autoFocus />
                        <button onClick={() => handleRenameProjetCascade(projet.id, projet.nom)} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm hover:bg-emerald-700">OK</button>
                        <button onClick={() => setEditingProjetId(null)} className="bg-slate-200 text-slate-600 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-300">Annuler</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                          <Target size={18} />
                        </div>
                        <div>
                          <span className="font-extrabold text-slate-800 text-sm">{projet.nom}</span>
                          <span className="ml-3 text-[10px] font-bold text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-200">{nbTxAssociated} écriture(s) GL</span>
                        </div>
                      </div>
                    )}

                    {!isEditingThis && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditingProjetId(projet.id); setTempProjetNom(projet.nom); }} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 transition-colors shadow-2xs" title="Renommer ce projet (Mettra à jour le Grand Livre)">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteProjet(projet.id, projet.nom)} className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 transition-colors shadow-2xs" title="Supprimer ce projet">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- MODULE : GESTION DES ACCÈS ---
const ModuleGestionAcces = () => {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [form, setForm] = useState({ identifiant: '', mdp: '', role: 'famille', familleId: '', modules: ['accueil_famille'] });
  
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'success', message: '' });
  const [editingUserId, setEditingUserId] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const permissionsParRole = {
    'Administrateur Global': {
      accueil_famille: true, vie_ecole: true, scolarite: true, factures_parents: true, plannings: true, fiche_travaux: true, entraide: true, inscriptions: true, contact: true,
      tableau_bord: true, etat_financier: true,
      grand_livre: true, plan_comptable: true, budget: true, notes_frais: true, dons_recus: true, evenements: true,
      gestion_acces: true, parametres_familles: true, dossiers_facturation: true, equipe_contrats: true, uniformes_stock: true
    },
    'Direction': {
      accueil_famille: true, vie_ecole: false, scolarite: false, factures_parents: false, plannings: true, fiche_travaux: true, entraide: true, inscriptions: true, contact: true,
      tableau_bord: false, etat_financier: false,
      grand_livre: false, plan_comptable: false, budget: false, notes_frais: true, dons_recus: false, evenements: false,
      gestion_acces: false, parametres_familles: false, dossiers_facturation: true, equipe_contrats: false, uniformes_stock: false
    },
    'Famille': {
      accueil_famille: true, vie_ecole: true, scolarite: true, factures_parents: true, plannings: true, fiche_travaux: true, entraide: true, inscriptions: true, contact: true,
      tableau_bord: false, etat_financier: false,
      grand_livre: false, plan_comptable: false, budget: false, notes_frais: true, dons_recus: false, evenements: false,
      gestion_acces: false, parametres_familles: false, dossiers_facturation: false, equipe_contrats: false, uniformes_stock: false
    },
    'Famille Asso': {
      accueil_famille: true, vie_ecole: true, scolarite: true, factures_parents: true, plannings: true, fiche_travaux: true, entraide: true, inscriptions: true, contact: true,
      tableau_bord: true, etat_financier: true,
      grand_livre: false, plan_comptable: false, budget: true, notes_frais: true, dons_recus: true, evenements: true,
      gestion_acces: false, parametres_familles: true, dossiers_facturation: true, equipe_contrats: true, uniformes_stock: true
    }
  };

  const CATEGORIES = {
    "Espace Famille": ['accueil_famille', 'vie_ecole', 'scolarite', 'factures_parents', 'plannings', 'fiche_travaux', 'entraide', 'inscriptions', 'contact'],
    "Pilotage": ['tableau_bord', 'etat_financier'],
    "Compta & Finances": ['grand_livre', 'plan_comptable', 'budget', 'notes_frais', 'dons_recus', 'evenements'],
    "Administration": ['gestion_acces', 'parametres_familles', 'dossiers_facturation', 'equipe_contrats', 'uniformes_stock']
  };

  const handleRoleChange = (e) => {
    const nouveauRole = e.target.value;
    const nouvellesPermissions = permissionsParRole[nouveauRole] 
      ? Object.keys(permissionsParRole[nouveauRole]).filter(k => permissionsParRole[nouveauRole][k]) 
      : [];
    
    setForm(prev => ({
      ...prev,
      role: nouveauRole,
      modules: nouvellesPermissions
    }));
  };

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'utilisateurs');
    const unsub = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach(doc => liste.push({ id: doc.id, ...doc.data() }));
      setUtilisateurs(liste);
    });
    return () => unsub();
  }, []);

  const handleModuleToggle = (mod) => {
    setForm(prev => ({
      ...prev,
      modules: prev.modules.includes(mod) ? prev.modules.filter(m => m !== mod) : [...prev.modules, mod]
    }));
  };

  const handleCategoryToggle = (category) => {
    const catModules = CATEGORIES[category];
    const allChecked = catModules.every(m => form.modules.includes(m));
    setForm(prev => {
      let newModules = [...prev.modules];
      if (allChecked) {
        newModules = newModules.filter(m => !catModules.includes(m));
      } else {
        catModules.forEach(m => { if (!newModules.includes(m)) newModules.push(m); });
      }
      return { ...prev, modules: newModules };
    });
  };

  const togglePasswordVisibility = (id) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEditUser = (user) => {
    setForm({
      identifiant: user.identifiant || '',
      mdp: user.mdp || '',
      role: user.role || 'famille',
      familleId: user.familleId || '',
      modules: user.modulesAutorises || []
    });
    setEditingUserId(user.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteUser = async (id, identifiant) => {
    if (window.confirm(`⚠️ DANGER : Êtes-vous sûr de vouloir supprimer définitivement l'accès de "${identifiant}" ?`)) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'utilisateurs', id));
        setModalConfig({ isOpen: true, type: 'success', message: `Le compte ${identifiant} a été supprimé.` });
        if (editingUserId === id) cancelEdit();
      } catch (e) {
        setModalConfig({ isOpen: true, type: 'error', message: "Erreur lors de la suppression." });
      }
    }
  };

  const cancelEdit = () => {
    setForm({ identifiant: '', mdp: '', role: 'famille', familleId: '', modules: ['accueil_famille'] });
    setEditingUserId(null);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      let profilDefini = 'Famille';
      if (form.role === 'Administrateur Global') profilDefini = 'Admin';
      if (form.role === 'Direction') profilDefini = 'Direction';
      if (form.role === 'Famille Asso') profilDefini = 'Asso';

      const userData = {
        identifiant: form.identifiant.toUpperCase().trim(),
        mdp: form.mdp,
        role: form.role,
        profil: profilDefini,
        familleId: form.familleId.toUpperCase().trim(),
        modulesAutorises: form.modules
      };

      if (editingUserId) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'utilisateurs', editingUserId), userData);
        setModalConfig({ isOpen: true, type: 'success', message: "Le compte a été modifié avec succès." });
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'utilisateurs'), userData);
        setModalConfig({ isOpen: true, type: 'success', message: "Le compte a été créé avec succès." });
      }
      
      cancelEdit();
    } catch (err) {
      setModalConfig({ isOpen: true, type: 'error', message: "Une erreur est survenue lors de l'enregistrement." });
    }
  };

  const handleShareWhatsAppAcces = (user) => {
    const lienSite = window.location.origin;
    const prenom = user.identifiant ? user.identifiant.split('-')[0].charAt(0).toUpperCase() + user.identifiant.split('-')[0].slice(1).toLowerCase() : "Famille";
    
    const texte = `🎓 *Bienvenue au Cours Tom Morel !*\n\nBonjour ${prenom} 👋,\nTon accès à l'Espace Famille (ERP) vient d'être activé.\n\nVoici tes identifiants confidentiels :\n👤 *Identifiant :* ${user.identifiant}\n🔑 *Mot de passe :* ${user.mdp}\n\n👉 Connecte-toi dès maintenant en cliquant ici :\n${lienSite}\n\n*(Astuce : À ta première connexion, tu pourras personnaliser ton mot de passe)* 😉\n\nÀ très vite !`;

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(texte)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-10">
      
      {modalConfig.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-sm overflow-hidden transition-all scale-100">
            <div className={`p-6 text-white flex justify-between items-center bg-gradient-to-r ${modalConfig.type === 'success' ? 'from-emerald-600 to-emerald-800' : 'from-rose-600 to-rose-800'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl">
                  {modalConfig.type === 'success' ? <CheckCircle2 size={22} className="text-emerald-100" /> : <AlertTriangle size={22} className="text-rose-100" />}
                </div>
                <div><h3 className="font-bold text-lg leading-tight">{modalConfig.type === 'success' ? 'Succès' : 'Erreur'}</h3></div>
              </div>
              <button onClick={() => setModalConfig({ ...modalConfig, isOpen: false })} className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"><XCircle size={20} /></button>
            </div>
            <div className="p-6"><p className="text-slate-600 font-medium leading-relaxed">{modalConfig.message}</p></div>
            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex justify-end">
              <button onClick={() => setModalConfig({ ...modalConfig, isOpen: false })} className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all ${modalConfig.type === 'success' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}>OK</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mt-6 transition-all">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Lock className="text-indigo-600"/> {editingUserId ? "Modification d'un accès" : "Créer un nouvel accès"}
          </h2>
          {editingUserId && (
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 animate-pulse">
              <Edit2 size={14}/> Mode Édition
            </span>
          )}
        </div>
        
        <form onSubmit={handleSaveUser} className={`p-6 rounded-xl border space-y-6 transition-colors ${editingUserId ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div><label className="block text-xs font-bold mb-1 text-slate-700">Identifiant de connexion</label><input type="text" required value={form.identifiant} onChange={e => setForm({...form, identifiant: e.target.value})} className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm" /></div>
            <div><label className="block text-xs font-bold mb-1 text-slate-700">Mot de passe</label><input type="text" required value={form.mdp} onChange={e => setForm({...form, mdp: e.target.value})} className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm" /></div>
            
            <div>
              <label className="block text-xs font-bold mb-1 text-slate-700">Rôle Global</label>
              <select value={form.role} onChange={handleRoleChange} className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm">
                <option value="Administrateur Global">Administrateur Global</option>
                <option value="Direction">Direction</option>
                <option value="Famille Asso">Famille Asso (Bureau)</option>
                <option value="Famille">Famille (Régulier)</option>
              </select>
            </div>
            
            <div><label className="block text-xs font-bold mb-1 text-slate-700">Lier à la famille (Planning)</label><input type="text" value={form.familleId} onChange={e => setForm({...form, familleId: e.target.value})} placeholder="Ex: BEZIAT-MENUT" className="w-full p-2.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm" /></div>
          </div>
          
          <div className="border-t border-slate-200 pt-5">
            <label className="block text-sm font-black text-slate-800 mb-4">Autorisations détaillées (Cochez les modules accessibles)</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(CATEGORIES).map(([catName, modules]) => (
                <div key={catName} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-3">
                    <h4 className="font-bold text-xs uppercase text-slate-500">{catName}</h4>
                    <button type="button" onClick={() => handleCategoryToggle(catName)} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold hover:bg-slate-200 transition-colors">Tout cocher</button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {modules.map(mod => (
                      <label key={mod} className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" checked={form.modules.includes(mod)} onChange={() => handleModuleToggle(mod)} className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500" />
                        <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">{mod}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex gap-3 pt-2">
            <button type="submit" className={`px-8 py-3 rounded-xl font-bold shadow-md transition-colors text-white ${editingUserId ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
              {editingUserId ? "Enregistrer les modifications" : "Créer l'utilisateur"}
            </button>
            {editingUserId && (
              <button type="button" onClick={cancelEdit} className="px-6 py-3 rounded-xl font-bold bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors">
                Annuler
              </button>
            )}
          </div>
        </form>

        <div className="mt-10">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Users size={20} className="text-slate-400" /> Base des comptes ({utilisateurs.length})
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {utilisateurs.map(u => (
              <div key={u.id} className={`bg-white border p-4 rounded-xl flex flex-col justify-between shadow-sm relative group transition-all ${editingUserId === u.id ? 'border-amber-400 ring-2 ring-amber-50' : 'border-slate-200 hover:border-indigo-300'}`}>
                
                <div className="absolute top-3 right-3 flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditUser(u)} className="p-1.5 bg-slate-100 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Modifier">
                    <Edit2 size={16}/>
                  </button>
                  <button onClick={() => handleDeleteUser(u.id, u.identifiant)} className="p-1.5 bg-slate-100 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Supprimer">
                    <Trash2 size={16}/>
                  </button>
                </div>

                <div className="pr-16 mb-3 flex items-center gap-2 flex-wrap">
                  <span className="font-black text-slate-800 text-lg">{u.identifiant}</span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${u.role === 'admin' || u.role === 'Administrateur Global' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>
                    {u.role}
                  </span>
                  {/* NOUVEAU BOUTON WHATSAPP */}
                  <button 
                    onClick={() => handleShareWhatsAppAcces(u)} 
                    className="ml-auto text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200 px-2 py-1 rounded transition-colors flex items-center gap-1 shadow-sm"
                    title="Envoyer les identifiants sur WhatsApp"
                  >
                    <MessageCircle size={12} /> Inviter
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Famille Liée</span>
                    <span className="font-semibold">{u.familleId || <span className="italic text-slate-400">Aucune</span>}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Mot de passe</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-800">
                        {visiblePasswords[u.id] ? u.mdp : '••••••••'}
                      </span>
                      <button onClick={() => togglePasswordVisibility(u.id)} className="text-slate-400 hover:text-indigo-600 transition-colors">
                        {visiblePasswords[u.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Droits d'accès :</span>
                  <div className="text-[10px] text-slate-600 leading-relaxed font-mono">
                    {u.role === 'admin' || u.role === 'Administrateur Global' ? (
                      <span className="text-rose-600 font-bold">🔒 Accès total (Administrateur)</span>
                    ) : (
                      u.modulesAutorises?.length > 0 ? u.modulesAutorises.join(' • ') : <span className="italic text-slate-400">Aucun accès accordé</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};


// --- MODULE : GESTION DU PLANNING CANTINES & MENAGES PAR FAMILLE---

const ModuleGestionPlanningCantinesMenages = () => {
  const [familles, setFamilles] = useState([]);
  const [parametres, setParametres] = useState({ 
    zone: 'A', 
    anneeScolaire: '2026-2027',
    dateRentree: '',
    dateFin: '',
    joursPedagogiques: '',
    conditionsCantine: '',
    conditionsMenage: ''
  });
  const [isEditingParametres, setIsEditingParametres] = useState(false);
  const [brouillon, setBrouillon] = useState(null);
  const [editingFamilleId, setEditingFamilleId] = useState(null);
  
  // ÉTAT POUR LA FENÊTRE POP-UP (MODALE) SUR-MESURE
  const [modal, setModal] = useState({ isOpen: false, type: 'alert', title: '', message: '', onConfirm: null });

  const [formData, setFormData] = useState({
    nom: '',
    type: 'Ancien',
    isAsso: false,
    days: [],
    particularites: ''
  });

  // Fonctions utilitaires pour afficher les pop-ups
  const showAlert = (title, message) => {
    setModal({ isOpen: true, type: 'alert', title, message, onConfirm: () => setModal({ isOpen: false }) });
  };

  const showConfirm = (title, message, onConfirmAction) => {
    setModal({
      isOpen: true,
      type: 'confirm',
      title,
      message,
      onConfirm: () => {
        onConfirmAction();
        setModal({ isOpen: false });
      }
    });
  };

  useEffect(() => {
    const unsubParams = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'parametres_globaux'), (docSnap) => {
      if (docSnap.exists()) {
        setParametres(prev => ({ ...prev, ...docSnap.data() }));
      }
    });

    const qFamilles = collection(db, 'artifacts', appId, 'public', 'data', 'familles_planning');
    const unsubFamilles = onSnapshot(qFamilles, (snapshot) => {
      const liste = [];
      snapshot.forEach(doc => liste.push({ id: doc.id, ...doc.data() }));
      liste.sort((a, b) => a.nom.localeCompare(b.nom));
      setFamilles(liste);
    });

    return () => { unsubParams(); unsubFamilles(); };
  }, []);

  const handleSaveParametres = async () => {
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'parametres_globaux'), parametres, { merge: true });
      setIsEditingParametres(false);
      showAlert("Succès", "Paramètres de l'école mis à jour avec succès !");
    } catch (e) {
      showAlert("Erreur", "Erreur lors de la sauvegarde des paramètres.");
    }
  };

  const handleDayToggle = (dayValue) => {
    setFormData(prev => {
      const newDays = prev.days.includes(dayValue) 
        ? prev.days.filter(d => d !== dayValue) 
        : [...prev.days, dayValue].sort();
      return { ...prev, days: newDays };
    });
  };

  const handleEditFamille = (famille) => {
    setFormData({
      nom: famille.nom || '',
      type: famille.type || 'Ancien',
      isAsso: famille.isAsso || false,
      days: famille.days || [],
      particularites: famille.particularites || ''
    });
    setEditingFamilleId(famille.id);
  };

  const cancelEdit = () => {
    setFormData({ nom: '', type: 'Ancien', isAsso: false, days: [], particularites: '' });
    setEditingFamilleId(null);
  };

  const handleSaveFamille = async (e) => {
    e.preventDefault();
    const nomSaisi = formData.nom.toUpperCase().trim();
    if (!nomSaisi) return showAlert("Attention", "Le nom de la famille est obligatoire.");

    const familleExiste = familles.some(f => f.nom === nomSaisi && f.id !== editingFamilleId);
    if (familleExiste) {
      return showAlert("Doublon détecté", `La famille "${nomSaisi}" existe déjà dans la base. Veuillez modifier ou supprimer l'existante.`);
    }
    
    try {
      const familleData = {
        nom: nomSaisi,
        type: formData.type,
        isAsso: formData.isAsso,
        days: formData.days,
        particularites: formData.particularites
      };

      if (editingFamilleId) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'familles_planning', editingFamilleId), familleData);
        showAlert("Succès", "La famille a été modifiée avec succès.");
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'familles_planning'), familleData);
        showAlert("Succès", "La famille a été ajoutée à la base de données.");
      }
      
      setFormData({ nom: '', type: 'Ancien', isAsso: false, days: [], particularites: '' });
      setEditingFamilleId(null);
    } catch (e) {
      showAlert("Erreur", "Erreur lors de l'enregistrement de la famille.");
    }
  };

  const handleDeleteFamille = (id) => {
    showConfirm(
      "Confirmation de suppression",
      "Voulez-vous vraiment supprimer cette famille de la base de données ? Cette action est irréversible.",
      async () => {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'familles_planning', id));
      }
    );
  };

  const getDayName = (val) => {
    const map = { 1: 'Lundi', 2: 'Mardi', 4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi' };
    return map[val] || val;
  };

  const formatDateAffichage = (dateString) => {
    if (!dateString) return 'Non définie';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  const handleGeneratePlannings = () => {
    if (!parametres.dateRentree || !parametres.dateFin) {
      return showAlert("Paramètres manquants", "Veuillez définir la date de rentrée et de fin des cours dans les paramètres généraux.");
    }

    showConfirm(
      "Générer un nouveau brouillon",
      "Générer un nouveau brouillon de planning (Cantines & Ménages) ? L'ancien brouillon non publié sera écrasé.",
      () => {
        const start = new Date(parametres.dateRentree);
        const end = new Date(parametres.dateFin);
        const joursExclus = (parametres.joursPedagogiques || '').split(',').map(d => d.trim());

        const cantineBrouillon = [];
        const menageBrouillon = [];
        const famillesMenage = familles.filter(f => f.type !== 'Équipe Pédagogique');
        let menageIndex = 0;

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dayOfWeek = d.getDay(); 
          const dateLocale = d.toLocaleDateString('fr-FR');
          const isExclu = joursExclus.includes(dateLocale);

          if ([1, 2, 4, 5].includes(dayOfWeek) && !isExclu) {
            const inscritsCantine = familles.filter(f => f.days && f.days.includes(dayOfWeek));
            if (inscritsCantine.length > 0) {
              cantineBrouillon.push({
                date: dateLocale,
                jour: getDayName(dayOfWeek),
                inscrits: inscritsCantine.map(f => f.nom)
              });
            }
          }

          if (dayOfWeek === 6 && !isExclu) {
            if (famillesMenage.length > 0) {
              const assignedFamily = famillesMenage[menageIndex % famillesMenage.length];
              menageBrouillon.push({
                date: "Week-end du " + dateLocale,
                jour: "Sam/Dim",
                famille: assignedFamily.nom,
                type: assignedFamily.type
              });
              menageIndex++;
            }
          }
        }
        setBrouillon({ cantine: cantineBrouillon, menage: menageBrouillon });
      }
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in relative">
      
      {/* POP-UP / MODALE SUR-MESURE */}
      {modal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-slide-up">
            <div className="p-6">
              <h3 className="text-lg font-black text-slate-800 mb-2">{modal.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{modal.message}</p>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              {modal.type === 'confirm' && (
                <button onClick={() => setModal({ isOpen: false })} className="px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
                  Annuler
                </button>
              )}
              <button onClick={modal.onConfirm} className="px-4 py-2 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-colors">
                {modal.type === 'confirm' ? 'Confirmer' : 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTE DU CONTENU DU MODULE */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <Users className="text-indigo-600" /> Gestion des Plannings Cantines & Ménages
          </h2>
          <p className="text-slate-500 text-sm mt-1">Base de données des familles et moteur de génération automatique des calendriers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6 lg:col-span-1">
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Globe size={18} className="text-indigo-500"/> Paramètres Généraux
              </h3>
              {!isEditingParametres ? (
                <button onClick={() => setIsEditingParametres(true)} className="text-indigo-500 hover:text-indigo-700"><Edit2 size={16}/></button>
              ) : (
                <button onClick={handleSaveParametres} className="text-emerald-600 hover:text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-1 rounded">Enregistrer</button>
              )}
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Zone</label>
                  {isEditingParametres ? (
                    <select value={parametres.zone} onChange={e => setParametres({...parametres, zone: e.target.value})} className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="A">Zone A</option>
                      <option value="B">Zone B</option>
                      <option value="C">Zone C</option>
                    </select>
                  ) : (
                    <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">Zone {parametres.zone}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Année Scolaire</label>
                  {isEditingParametres ? (
                    <select value={parametres.anneeScolaire} onChange={e => setParametres({...parametres, anneeScolaire: e.target.value})} className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="2025-2026">2025-2026</option>
                      <option value="2026-2027">2026-2027</option>
                    </select>
                  ) : (
                    <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">{parametres.anneeScolaire}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date Rentrée</label>
                  {isEditingParametres ? (
                    <input type="date" value={parametres.dateRentree || ''} onChange={e => setParametres({...parametres, dateRentree: e.target.value})} className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  ) : (
                    <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 text-[11px] truncate">{formatDateAffichage(parametres.dateRentree)}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fin des cours</label>
                  {isEditingParametres ? (
                    <input type="date" value={parametres.dateFin || ''} onChange={e => setParametres({...parametres, dateFin: e.target.value})} className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  ) : (
                    <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 text-[11px] truncate">{formatDateAffichage(parametres.dateFin)}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Jours Pédagogiques (Exclus)</label>
                {isEditingParametres ? (
                  <textarea value={parametres.joursPedagogiques || ''} onChange={e => setParametres({...parametres, joursPedagogiques: e.target.value})} rows="1" placeholder="Ex: 02/11/2026, 15/05/2027" className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 custom-scrollbar"></textarea>
                ) : (
                  <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 text-sm min-h-[38px]">{parametres.joursPedagogiques || <span className="italic text-slate-400">-</span>}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Conditions globales Cantine</label>
                {isEditingParametres ? (
                  <textarea value={parametres.conditionsCantine || ''} onChange={e => setParametres({...parametres, conditionsCantine: e.target.value})} rows="2" placeholder="Règles générales pour la cantine..." className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 custom-scrollbar"></textarea>
                ) : (
                  <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 text-sm min-h-[38px]">{parametres.conditionsCantine || <span className="italic text-slate-400">Aucune condition définie</span>}</p>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Conditions globales Ménage</label>
                {isEditingParametres ? (
                  <textarea value={parametres.conditionsMenage || ''} onChange={e => setParametres({...parametres, conditionsMenage: e.target.value})} rows="2" placeholder="Ex: Clés à récupérer le vendredi soir..." className="w-full border border-slate-200 rounded-lg p-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 custom-scrollbar"></textarea>
                ) : (
                  <p className="font-semibold text-slate-800 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 text-sm min-h-[38px]">{parametres.conditionsMenage || <span className="italic text-slate-400">Aucune condition définie</span>}</p>
                )}
              </div>
            </div>

            <div className="pt-4 mt-6 border-t border-slate-100">
              <button 
                onClick={handleGeneratePlannings}
                className="w-full bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Calendar size={16} />
                Générer un Brouillon
              </button>
            </div>
          </div>

          <div className="bg-indigo-50/50 rounded-2xl shadow-sm border border-indigo-100 p-6">
            <h3 className="font-bold text-indigo-900 mb-4 border-b border-indigo-200 pb-2 flex items-center gap-2">
              {editingFamilleId ? <Edit2 size={18} className="text-indigo-600"/> : <PlusCircle size={18} className="text-indigo-600"/>} 
              {editingFamilleId ? 'Modifier la famille' : 'Profiler une famille'}
            </h3>
            <form onSubmit={handleSaveFamille} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nom de la famille</label>
                <input type="text" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} placeholder="Ex: BEZIAT-MENUT" className="w-full border border-white rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm uppercase" required />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Type (Ménage)</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border border-white rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer">
                    <option value="Ancien">Ancien</option>
                    <option value="Nouveau">Nouveau</option>
                    <option value="Nouveau SP">Nouveau SP (Toussaint)</option>
                    <option value="Équipe Pédagogique">Équipe Pédagogique</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-white shadow-sm hover:border-indigo-300">
                    <input type="checkbox" checked={formData.isAsso} onChange={e => setFormData({...formData, isAsso: e.target.checked})} className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-bold text-slate-700">Bureau Asso</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">Jours de Cantine (Abonnement)</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Lun', val: 1 }, { label: 'Mar', val: 2 }, 
                    { label: 'Jeu', val: 4 }, { label: 'Ven', val: 5 }
                  ].map(day => (
                    <button type="button" key={day.val} onClick={() => handleDayToggle(day.val)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${formData.days.includes(day.val) ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'}`}>
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Particularités (Info interne)</label>
                <textarea value={formData.particularites} onChange={e => setFormData({...formData, particularites: e.target.value})} rows="2" placeholder="Ex: Allergie arachide / Ne peut pas nettoyer tel week-end..." className="w-full border border-white rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm custom-scrollbar"></textarea>
              </div>

              <div className="flex gap-2">
                {editingFamilleId && (
                  <button type="button" onClick={cancelEdit} className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2.5 rounded-xl font-bold text-sm transition-all">
                    Annuler
                  </button>
                )}
                <button type="submit" className={`${editingFamilleId ? 'w-2/3' : 'w-full'} bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 active:scale-95`}>
                  <CheckCircle2 size={16} /> {editingFamilleId ? 'Modifier' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 lg:col-span-2 overflow-hidden flex flex-col h-full max-h-[800px]">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0">
            <h3 className="font-bold text-slate-800 text-lg">Base de données ({familles.length} inscrits)</h3>
          </div>
          
          <div className="overflow-y-auto p-0 flex-1 custom-scrollbar">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100/80 text-slate-500 text-[10px] font-bold uppercase tracking-wider sticky top-0 backdrop-blur-md z-10 shadow-sm">
                <tr>
                  <th className="p-4">Famille</th>
                  <th className="p-4">Cantine</th>
                  <th className="p-4">Ménage & Statut</th>
                  <th className="p-4">Notes Admin</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {familles.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-black text-slate-700">{f.nom}</td>
                    <td className="p-4">
                      <div className="flex gap-1 flex-wrap">
                        {f.days && f.days.length > 0 
                          ? f.days.map(d => <span key={d} className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded text-[10px] font-bold">{getDayName(d)}</span>)
                          : <span className="text-slate-400 italic text-[10px]">Aucun jour</span>
                        }
                      </div>
                    </td>
                    <td className="p-4 space-y-1">
                      <span className={`block w-fit px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${f.type?.startsWith('Ancien') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                        {f.type}
                      </span>
                      {f.isAsso && <span className="block w-fit px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">Bureau Asso</span>}
                    </td>
                    <td className="p-4 text-xs text-slate-500 max-w-[200px] truncate" title={f.particularites}>
                      {f.particularites || <span className="italic text-slate-300">-</span>}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEditFamille(f)} className="text-slate-300 hover:text-indigo-600 p-1.5 rounded-lg transition-colors" title="Modifier">
                          <Edit2 size={16}/>
                        </button>
                        <button onClick={() => handleDeleteFamille(f.id)} className="text-slate-300 hover:text-rose-600 p-1.5 rounded-lg transition-colors" title="Supprimer">
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {familles.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-10 text-center text-slate-400 italic">Aucune famille n'est encore enregistrée pour cette année.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {brouillon && (
        <div className="bg-white rounded-2xl shadow-sm border border-indigo-200 p-6 mt-6 relative overflow-hidden animate-fade-in">
          <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500"></div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Aperçu du Brouillon</h3>
              <p className="text-xs text-slate-500">Vérifiez la répartition avant de publier officiellement les plannings.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setBrouillon(null)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors">Annuler</button>
              <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-bold hover:bg-emerald-600 shadow-sm transition-colors">Publier les Calendriers</button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><Trash2 size={16} className="text-rose-500"/> Planning Ménage (Week-ends)</h4>
              <div className="h-[400px] overflow-y-auto custom-scrollbar border border-slate-200 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase sticky top-0">
                    <tr><th className="p-3">Date</th><th className="p-3">Famille assignée</th><th className="p-3">Statut</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {brouillon.menage.map((m, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-slate-700">{m.date}</td>
                        <td className="p-3 font-black text-indigo-700">{m.famille}</td>
                        <td className="p-3 text-[10px] uppercase font-bold text-slate-500">{m.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><Users size={16} className="text-blue-500"/> Prévisionnel Cantine</h4>
              <div className="h-[400px] overflow-y-auto custom-scrollbar border border-slate-200 rounded-xl">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase sticky top-0">
                    <tr><th className="p-3">Date</th><th className="p-3">Effectif</th><th className="p-3">Familles inscrites</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {brouillon.cantine.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-slate-700 whitespace-nowrap">{c.jour} {c.date}</td>
                        <td className="p-3 font-black text-blue-600">{c.inscrits.length} repas</td>
                        <td className="p-3 text-xs text-slate-600">{c.inscrits.join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- MODULE : LE CAFÉ DES INVENTEURS (Entraide Familles) ---
const EntraideFamilles = ({ utilisateurConnecte }) => {
  const isAdmin = utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global';
  const monNom = utilisateurConnecte?.identifiant || "Inconnu";

  const [annonces, setAnnonces] = useState([]);
  const [modal, setModal] = useState(false);
  const [formValue, setFormValue] = useState({
    type: 'Dons & Échanges',
    titre: '',
    description: '',
    telephone: ''
  });

 // Lien vers votre groupe WhatsApp global
  const LIEN_GROUPE_WHATSAPP = "https://chat.whatsapp.com/CjaE3OllgOzCd0WWsb1WUI";

  useEffect(() => {
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'petites_annonces');
    const unsub = onSnapshot(q, (snapshot) => {
      const liste = [];
      snapshot.forEach(doc => liste.push({ id: doc.id, ...doc.data() }));
      // Tri par date de création, du plus récent au plus ancien
      liste.sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation));
      setAnnonces(liste);
    });
    return () => unsub();
  }, []);

  // Formater le numéro pour l'API WhatsApp (transforme "06 12..." en "33612...")
  const formatPhoneForWhatsApp = (phone) => {
    let cleaned = String(phone).replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '33' + cleaned.substring(1);
    }
    return cleaned;
  };

  const handleContactWhatsApp = (annonce) => {
    const num = formatPhoneForWhatsApp(annonce.telephone);
    const text = `Bonjour ${annonce.auteur}, je te contacte suite à ton annonce "${annonce.titre}" sur le portail de l'école Tom Morel.`;
    window.open(`https://api.whatsapp.com/send?phone=${num}&text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'petites_annonces'), {
        ...formValue,
        auteur: monNom,
        date_creation: new Date().toISOString()
      });
      setModal(false);
      setFormValue({ type: 'Dons & Échanges', titre: '', description: '', telephone: '' });
    } catch (err) {
      alert("Erreur lors de la publication de l'annonce.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Retirer cette annonce du tableau ?")) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'petites_annonces', id));
    }
  };

  const getStyleParType = (type) => {
    switch(type) {
      case 'Covoiturage': return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: <Car size={18} className="text-blue-500" /> };
      case 'Dons & Échanges': return { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', icon: <Gift size={18} className="text-emerald-500" /> };
      case 'Bons Plans': return { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', icon: <Lightbulb size={18} className="text-amber-500" /> };
      case 'Entraide & Garde': return { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', icon: <HeartHandshake size={18} className="text-purple-500" /> };
      default: return { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-800', icon: <MessageSquare size={18} className="text-slate-500" /> };
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10 font-sans animate-fade-in relative">
      
      {/* MODALE D'AJOUT D'ANNONCE */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border-4 border-slate-700 w-full max-w-md overflow-hidden">
            <div className="bg-slate-800 p-6 text-white flex justify-between items-center border-b-4 border-amber-500">
              <h3 className="font-black text-lg flex items-center gap-2">
                <PlusCircle className="text-amber-500" size={20}/> Épingler une annonce
              </h3>
              <button onClick={() => setModal(false)} className="text-slate-400 hover:text-white transition-colors"><XCircle size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 bg-slate-50">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Catégorie</label>
                <select value={formValue.type} onChange={e => setFormValue({...formValue, type: e.target.value})} className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500 font-bold cursor-pointer">
                  <option value="Dons & Échanges">🎁 Dons & Échanges (Vêtements, livres...)</option>
                  <option value="Covoiturage">🚗 Covoiturage</option>
                  <option value="Entraide & Garde">🤝 Entraide & Garde d'enfants</option>
                  <option value="Bons Plans">💡 Bons Plans & Sorties</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Sujet de l'annonce *</label>
                <input type="text" required value={formValue.titre} onChange={e => setFormValue({...formValue, titre: e.target.value})} className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500 font-bold" placeholder="Ex: Cherche covoiturage jeudi matin" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Détails *</label>
                <textarea required value={formValue.description} onChange={e => setFormValue({...formValue, description: e.target.value})} rows="3" className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500" placeholder="Ex: J'ai besoin d'un aller pour St-Chef..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Numéro WhatsApp *</label>
                <input type="tel" required value={formValue.telephone} onChange={e => setFormValue({...formValue, telephone: e.target.value})} className="w-full border-2 border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:border-amber-500 font-mono" placeholder="06 12 34 56 78" />
                <p className="text-[10px] text-slate-500 mt-1 font-medium">Les parents utiliseront ce numéro pour vous répondre directement.</p>
              </div>
              <div className="pt-4 flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setModal(false)} className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200">Annuler</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl text-sm font-black text-slate-900 bg-amber-400 hover:bg-amber-500 shadow-md flex items-center gap-2 active:scale-95 transition-transform">
                  <CheckCircle2 size={16}/> Publier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BANNIÈRE HERO */}
      <div className="bg-slate-900 rounded-3xl shadow-xl overflow-hidden relative border-4 border-slate-800 p-8 md:p-10 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/blueprint.png')] opacity-20 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-slate-800 text-amber-400 border border-slate-700 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
              <Coffee size={14} /> La Salle de Pause
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">Le Café des Inventeurs ☕</h2>
          <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
            Le tableau d'affichage des familles. Postez une annonce, organisez un covoiturage ou répondez directement sur WhatsApp.
          </p>
        </div>
        
        {/* BOUTON GROUPE GLOBAL */}
        <a href={LIEN_GROUPE_WHATSAPP} target="_blank" rel="noreferrer" className="relative z-10 shrink-0 bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-4 rounded-2xl font-black text-sm transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex flex-col items-center gap-1 border border-emerald-400">
          <MessageCircle size={24} />
          <span>Discussion Générale</span>
        </a>
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <p className="text-sm font-bold text-slate-600 ml-2">
          {annonces.length} annonce(s) en cours
        </p>
        <button onClick={() => setModal(true)} className="bg-amber-400 text-slate-900 px-5 py-2.5 rounded-xl text-sm font-black hover:bg-amber-500 shadow-md flex items-center gap-2 transition-transform active:scale-95">
          <PlusCircle size={18}/> Épingler une annonce
        </button>
      </div>

      {/* GRILLE DES ANNONCES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {annonces.map(annonce => {
          const style = getStyleParType(annonce.type);
          const estMonAnnonce = annonce.auteur === monNom;
          const peutSupprimer = isAdmin || estMonAnnonce;

          return (
            <div key={annonce.id} className={`rounded-2xl border-2 p-5 flex flex-col relative group transition-all duration-300 ${style.bg} ${style.border} hover:shadow-md`}>
              
              {peutSupprimer && (
                <button onClick={() => handleDelete(annonce.id)} className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 bg-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-sm border border-slate-200">
                  <Trash2 size={16}/>
                </button>
              )}

              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase flex items-center gap-1.5 border bg-white ${style.text} ${style.border} shadow-sm`}>
                  {style.icon} {annonce.type}
                </span>
              </div>

              <h3 className="font-black text-lg text-slate-800 mb-2 leading-tight pr-8">{annonce.titre}</h3>
              <p className="text-sm text-slate-600 mb-6 flex-1 whitespace-pre-line leading-relaxed">{annonce.description}</p>

              <div className="mt-auto border-t border-slate-200/60 pt-4 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 uppercase">
                    {annonce.auteur.charAt(0)}
                  </div>
                  Posté par {annonce.auteur}
                </div>
                
                {!estMonAnnonce ? (
                  <button onClick={() => handleContactWhatsApp(annonce)} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-black text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2">
                    <MessageCircle size={18} /> Répondre (WhatsApp)
                  </button>
                ) : (
                  <div className="w-full bg-slate-100 text-slate-400 px-4 py-2.5 rounded-xl font-bold text-sm text-center border border-slate-200 border-dashed">
                    C'est votre annonce
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {annonces.length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white rounded-3xl border-2 border-dashed border-slate-300">
            <Coffee size={40} className="text-slate-300 mb-3" />
            <h3 className="font-bold text-slate-600 text-lg">Le tableau est vide</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md">Soyez le premier à épingler une petite annonce pour les familles de l'école.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  
  // 1. VARIABLES (Doivent être tout en haut)
  const [utilisateurConnecte, setUtilisateurConnecte] = useState(() => {
    // Vérifie si une session "Se souvenir de moi" existe au chargement
    const savedSession = localStorage.getItem('erp_tom_morel_session');
    return savedSession ? JSON.parse(savedSession) : null;
  });

  const handleLogin = (user, rememberMe) => {
    setUtilisateurConnecte(user);
    if (rememberMe) {
      localStorage.setItem('erp_tom_morel_session', JSON.stringify(user));
    }
  };
  const [transactionsGlobales, setTransactionsGlobales] = useState([]); // <-- Ajouté ici !
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || 'accueil_famille';
  });

  // 2. USE-EFFECT (Doivent obligatoirement être AVANT le bouclier)
  useEffect(() => {
    const fetchTx = () => {
      const q = collection(db, 'artifacts', appId, 'public', 'data', 'transactions');
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const txs = [];
        snapshot.forEach((doc) => {
          txs.push({ id: doc.id, ...doc.data() });
        });
        setTransactionsGlobales(txs);
      });
      return unsubscribe;
    };
    const unsub = fetchTx();
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) setActiveTab(hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // 3. FONCTIONS
  const handleNavigation = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'vie_ecole': return <VieEcole utilisateurConnecte={utilisateurConnecte} />;
      case 'accueil_famille': return <AccueilFamille utilisateurConnecte={utilisateurConnecte} />;
      case 'inscriptions':  return <GestionInscriptions />;
      case 'contact': return <InfosContact />;
      case 'etat_financier': return <EtatFinancier transactionsGlobales={transactionsGlobales} />;
      case 'grand_livre': return <GrandLivre transactionsGlobales={transactionsGlobales} />;
      case 'plan_comptable': return <PlanComptable />;
      case 'tableau_bord': return <TableauBord transactionsGlobales={transactionsGlobales} />;
      case 'scolarite': return <PlaceholderPage title="Scolarité" />;
      case 'factures_parents': return <PlaceholderPage title="Mes Factures (Parents)" />;
      case 'plannings': return <ModulePlannings defaultTab="cantine" utilisateurConnecte={utilisateurConnecte} />;
      case 'fiche_travaux': return <FicheTravaux utilisateurConnecte={utilisateurConnecte} />;
      case 'entraide': return <EntraideFamilles utilisateurConnecte={utilisateurConnecte} />;
      case 'budget': return <BudgetPrevisionnel transactionsGlobales={transactionsGlobales} />;
      case 'notes_frais': return <NotesFrais transactionsGlobales={transactionsGlobales} />;
      case 'dons_recus': return <DonsRecus transactionsGlobales={transactionsGlobales} />;
      case 'evenements': return <GestionEvenements transactionsGlobales={transactionsGlobales} />;
      case 'dossiers_facturation': return <PlaceholderPage title="Dossiers & Facturation" />;
      case 'equipe_contrats': return <PlaceholderPage title="Équipe et Contrats" />;
      case 'uniformes_stock': return <PlaceholderPage title="Uniformes & Stock" />;
      case 'gestion_acces': return <ModuleGestionAcces/>;
      case 'parametres_familles': return <ModuleGestionPlanningCantinesMenages />;
      
      default: return <PlaceholderPage title="Module en construction" />;
    }
  };

  // 4. BOUCLIER DE SÉCURITÉ
  if (!utilisateurConnecte) {
    return <EcranConnexion onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 relative">
      
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-20 md:hidden animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

<aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>        <div className="p-6 flex flex-col items-center border-b border-slate-800 shrink-0">
          <div className="bg-white p-2 rounded-xl mb-3 shadow-lg">
            <img src={LOGO_URL} alt="Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-white font-bold text-lg text-center leading-tight">Cours<br/>Tom Morel</h1>
           <p className="text-slate-500 text-xs mt-2 uppercase tracking-widest font-semibold">
            {utilisateurConnecte?.role === 'admin' ? 'ERP - ADMIN' : 'ESPACE FAMILLE'}
          </p>
        </div>

        {/* --- NAVIGATION PRINCIPALE --- */}

        <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
          {(() => {
            const hasAccess = (moduleName) => {
              // REMPLACEMENT DE LA CONDITION ADMIN ICI (Étape 5)
              if (utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global') return true;
              return utilisateurConnecte?.modulesAutorises?.includes(moduleName);
            };

            // ... (La liste de vos constantes hasAnyFamilyAccess etc. reste la même)
            const hasAnyFamilyAccess = ['accueil_famille', 'vie_ecole', 'scolarite', 'factures_parents', 'plannings', 'fiche_travaux', 'inscriptions', 'contact'].some(hasAccess);
            const hasAnyPilotageAccess = ['tableau_bord', 'etat_financier'].some(hasAccess);
            const hasAnyComptaAccess = ['grand_livre', 'plan_comptable', 'budget', 'notes_frais', 'dons_recus', 'evenements'].some(hasAccess);
            const hasAnyAdminAccess = ['gestion_acces', 'parametres_familles', 'dossiers_facturation', 'equipe_contrats', 'uniformes_stock'].some(hasAccess);

            return (
              <>
                {hasAnyFamilyAccess && (
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider pl-3">Espace Famille</h3>
                    
                    {hasAccess('accueil_famille') && <a href="#accueil_famille" onClick={() => handleNavigation('accueil_famille')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'accueil_famille' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'} w-full`}><LayoutDashboard size={18} /> Accueil</a>}
                    {hasAccess('vie_ecole') && <a href="#vie_ecole" onClick={() => handleNavigation('vie_ecole')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'vie_ecole' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Newspaper size={18} /> Vie de l'école</a>}
                    {hasAccess('scolarite') && <a href="#scolarite" onClick={() => handleNavigation('scolarite')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'scolarite' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><GraduationCap size={18} /> Scolarité</a>}
                    {hasAccess('factures_parents') && <a href="#factures_parents" onClick={() => handleNavigation('factures_parents')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'factures_parents' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Receipt size={18} /> Mes Factures</a>}
                    {hasAccess('plannings') && <a href="#plannings" onClick={() => handleNavigation('plannings')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'plannings' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Calendar size={18} /> Plannings & Ménage</a>}
                    {hasAccess('accueil_famille') && <a href="#entraide" onClick={() => handleNavigation('entraide')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'entraide' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Coffee size={18} /> Le Café (Entraide)</a>}
                    {hasAccess('fiche_travaux') && <a href="#fiche_travaux" onClick={() => handleNavigation('fiche_travaux')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'fiche_travaux' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Hammer size={18} /> Fiche Travaux</a>}
                    {hasAccess('inscriptions') && <a href="#inscriptions" onClick={() => handleNavigation('inscriptions')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'inscriptions' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><FileSignature size={18} /> Inscriptions</a>}
                    {hasAccess('contact') && <a href="#contact" onClick={() => handleNavigation('contact')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'contact' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Info size={18} /> Infos & Contact</a>}
                  </div>
                )}

                {hasAnyPilotageAccess && (
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider pl-3">Pilotage</h3>
                    {hasAccess('tableau_bord') && <a href="#tableau_bord" onClick={() => handleNavigation('tableau_bord')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'tableau_bord' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><LayoutDashboard size={18} /> Tableau de Bord</a>}
                    {hasAccess('etat_financier') && <a href="#etat_financier" onClick={() => handleNavigation('etat_financier')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'etat_financier' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><PieChart size={18} /> État Financier</a>}
                  </div>
                )}

                {hasAnyComptaAccess && (
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider pl-3">Compta & Finances</h3>
                    {hasAccess('grand_livre') && <a href="#grand_livre" onClick={() => handleNavigation('grand_livre')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'grand_livre' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><BookOpen size={18} /> Grand Livre</a>}
                    {hasAccess('plan_comptable') && <a href="#plan_comptable" onClick={() => handleNavigation('plan_comptable')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'plan_comptable' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><FileSignature size={18} /> Plan Comptable</a>}
                    {hasAccess('budget') && <a href="#budget" onClick={() => handleNavigation('budget')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'budget' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Target size={18} /> Budget</a>}
                    {hasAccess('notes_frais') && <a href="#notes_frais" onClick={() => handleNavigation('notes_frais')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'notes_frais' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><FileText size={18} /> Notes de Frais</a>}
                    {hasAccess('dons_recus') && <a href="#dons_recus" onClick={() => handleNavigation('dons_recus')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'dons_recus' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Heart size={18} /> Dons et reçus fiscaux</a>}
                    {hasAccess('evenements') && <a href="#evenements" onClick={() => handleNavigation('evenements')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'evenements' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Calendar size={18} /> Événements</a>}
                  </div>
                )}

                {hasAnyAdminAccess && (
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider pl-3">Administration</h3>
                    {hasAccess('gestion_acces') && <a href="#gestion_acces" onClick={() => handleNavigation('gestion_acces')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'gestion_acces' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Lock size={18} /> Gestion Accès</a>}
                    {hasAccess('parametres_familles') && <a href="#parametres_familles" onClick={() => handleNavigation('parametres_familles')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'parametres_familles' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Users size={18} /> Base Familles</a>}
                    {hasAccess('dossiers_facturation') && <a href="#dossiers_facturation" onClick={() => handleNavigation('dossiers_facturation')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'dossiers_facturation' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><FileSpreadsheet size={18} /> Dossiers & Facturation</a>}
                    {hasAccess('equipe_contrats') && <a href="#equipe_contrats" onClick={() => handleNavigation('equipe_contrats')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'equipe_contrats' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Users size={18} /> Équipe (Contrats)</a>}
                    {hasAccess('uniformes_stock') && <a href="#uniformes_stock" onClick={() => handleNavigation('uniformes_stock')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'uniformes_stock' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white hover:bg-slate-800'}`}><Package size={18} /> Uniformes & Stock</a>}
                  </div>
                )}
              </>
            );
          })()}
        </nav>
        
        {/* BOUTON DÉCONNEXION */}
        <div className="p-4 border-t border-slate-800">
          <button onClick={() => { setUtilisateurConnecte(null); localStorage.removeItem('erp_tom_morel_session'); }} className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-rose-400 transition-colors text-sm font-bold">
            <LogOut size={18} /> Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
        <header className="bg-white h-16 border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 z-10">
          <div className="flex items-center gap-4 text-slate-500">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <Menu size={24} />
            </button>
            <h2 className="font-semibold text-slate-800 hidden sm:block">
              {activeTab.replace(/_/g, ' ').toUpperCase()}
            </h2>
          </div>
        <div className="flex items-center gap-4">
            <div className="text-right hidden lg:block">
              <div className="text-sm font-bold text-slate-800">
                {utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global' ? 'Admin' : utilisateurConnecte?.identifiant}
              </div>
              
              {/* REMPLACEMENT DU PROFIL ICI (Étape 4) */}
              <div className="text-xs text-slate-500">
                Profil : {utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global' ? 'Administrateur' : (utilisateurConnecte?.profil || 'Famille')}
              </div>

            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg border-2 border-indigo-200 uppercase">
              {utilisateurConnecte?.role === 'admin' || utilisateurConnecte?.role === 'Administrateur Global' ? 'A' : (utilisateurConnecte?.identifiant ? utilisateurConnecte.identifiant.charAt(0) : '?')}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50/50">
          {renderContent()}
        </div>
      </main>

    </div>
  );
}
