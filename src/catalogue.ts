import {
  Apple, BedDouble, Bike, BookOpen, Brain, Bus, Camera, CookingPot, Dumbbell, Footprints, Guitar, HandHeart, Home, Languages, Leaf, MessageCircleHeart, Moon,
  NotebookPen, Palette, PersonStanding, PiggyBank, Receipt, Salad, Smartphone, Sparkles, Star, Sun, Trees, Users, Utensils, Wind, GlassWater, GraduationCap, type LucideIcon,
} from 'lucide-react'
import type { Frequency } from './logic.ts'

export const ICONS: Record<string, LucideIcon> = {
  Apple, BedDouble, Bike, BookOpen, Brain, Bus, Camera, CookingPot, Dumbbell, Footprints, Guitar, HandHeart, Home, Languages, Leaf, MessageCircleHeart, Moon,
  NotebookPen, Palette, PersonStanding, PiggyBank, Receipt, Salad, Smartphone, Sparkles, Star, Sun, Trees, Users, Utensils, Wind, GlassWater, GraduationCap,
}
export const DOMAINS: Record<string, { name: string; color: string }> = {
  bouger: { name: 'Bouger', color: '#c4512d' },
  dormir: { name: 'Dormir', color: '#5b52b5' },
  manger: { name: 'Manger', color: '#3a7f45' },
  esprit: { name: 'Esprit', color: '#1f7f8c' },
  apprendre: { name: 'Apprendre', color: '#2f66b8' },
  argent: { name: 'Argent', color: '#8a6410' },
  liens: { name: 'Liens', color: '#b93f6e' },
  maison: { name: 'Maison', color: '#7a5240' },
  perso: { name: 'Perso', color: '#566078' },
}
const all: Frequency = { kind: 'jours', days: [0, 1, 2, 3, 4, 5, 6] }
const work: Frequency = { kind: 'jours', days: [0, 1, 2, 3, 4] }
const times = (n: number): Frequency => ({ kind: 'semaine', times: n })

export interface Idea { name: string; mini: string; icon: string; domain: string; freq: Frequency }
const idea = (domain: string, icon: string, name: string, mini: string, freq: Frequency): Idea => ({ domain, icon, name, mini, freq })

/** Toujours formulé en « faire », avec une version mini pour les jours sans énergie. */
export const CATALOGUE: Idea[] = [
  idea('bouger', 'Footprints', 'Marcher 30 minutes', 'Faire le tour du pâté de maisons', all),
  idea('bouger', 'Dumbbell', 'Faire du renforcement', '5 pompes ou 10 squats', times(3)),
  idea('bouger', 'PersonStanding', 'M’étirer 10 minutes', 'Un seul étirement', all),
  idea('bouger', 'Bike', 'Faire une vraie séance de sport', 'Mettre ma tenue et bouger 5 minutes', times(2)),
  idea('bouger', 'Bus', 'Faire un trajet à pied ou à vélo', 'Descendre un arrêt plus tôt', work),
  idea('dormir', 'Moon', 'Me coucher à heure fixe', 'Être au lit 15 minutes plus tôt', all),
  idea('dormir', 'Smartphone', 'Poser mon téléphone hors de la chambre', 'Le poser hors de portée du lit', all),
  idea('dormir', 'BedDouble', 'Garder 30 minutes calmes avant de dormir', '5 minutes sans écran', all),
  idea('manger', 'CookingPot', 'Cuisiner maison', 'Un plat très simple', times(4)),
  idea('manger', 'Salad', 'Manger des légumes à chaque repas', 'Des légumes à un repas', all),
  idea('manger', 'GlassWater', 'Boire assez d’eau', 'Un verre au réveil', all),
  idea('manger', 'Apple', 'Prendre un fruit en collation', 'La moitié d’un fruit', all),
  idea('manger', 'Leaf', 'Manger végétarien', 'Un repas sans viande', times(2)),
  idea('esprit', 'Wind', 'Respirer ou méditer 10 minutes', 'Trois grandes respirations', all),
  idea('esprit', 'NotebookPen', 'Écrire quelques lignes', 'Une seule phrase', all),
  idea('esprit', 'Sun', 'Sortir prendre la lumière', '5 minutes dehors', all),
  idea('esprit', 'Trees', 'Passer du temps dans la nature', 'Un tour au parc', times(1)),
  idea('esprit', 'Palette', 'Créer quelque chose', 'Un croquis de 5 minutes', times(2)),
  idea('apprendre', 'BookOpen', 'Lire 20 pages', 'Lire une page', all),
  idea('apprendre', 'Languages', 'Pratiquer une langue', 'Réviser 5 mots', all),
  idea('apprendre', 'Guitar', 'Jouer d’un instrument', 'Un morceau que je connais', times(3)),
  idea('apprendre', 'GraduationCap', 'Avancer dans une formation', 'Relire mes dernières notes', times(2)),
  idea('argent', 'PiggyBank', 'Mettre de l’argent de côté', 'Un euro suffit', times(1)),
  idea('argent', 'Receipt', 'Faire le point sur mes dépenses', 'Vérifier mon solde', times(1)),
  idea('argent', 'Utensils', 'Préparer mon repas du midi', 'Préparer juste la collation', work),
  idea('liens', 'MessageCircleHeart', 'Prendre des nouvelles d’un proche', 'Envoyer un message', times(2)),
  idea('liens', 'Users', 'Voir des amis ou ma famille', 'Proposer une date', times(1)),
  idea('liens', 'HandHeart', 'Rendre service', 'Un petit geste', times(1)),
  idea('liens', 'Camera', 'Garder un souvenir de la semaine', 'Une photo', times(1)),
  idea('maison', 'Home', 'Ranger 10 minutes', 'Ranger cinq objets', all),
  idea('maison', 'Sparkles', 'Trier un tiroir ou une étagère', 'Me séparer d’un objet', times(1)),
  idea('maison', 'Brain', 'Préparer ma journée du lendemain', 'Noter une priorité', work),
]
