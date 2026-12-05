
import { defineStore } from "pinia";
import type { User } from "firebase/auth";

import {
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  doc,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";


import type {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";

import tempretures from "../data/tempretures.json";
import db from "../firebase";

let stopListening: Unsubscribe | null = null;

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],

    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,

    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,

    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,

    user: null as User | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
  }),

  actions: {
    async init() {
      const [baseDocs, creamerDocs, syrupDocs] = await Promise.all([
        getDocs(collection(db, "bases")),
        getDocs(collection(db, "creamers")),
        getDocs(collection(db, "syrups")),
      ]);

      this.bases = baseDocs.docs.map(
        (doc) => doc.data() as BaseBeverageType
      );

      this.creamers = creamerDocs.docs.map(
        (doc) => doc.data() as CreamerType
      );

      this.syrups = syrupDocs.docs.map(
        (doc) => doc.data() as SyrupType
      );

      this.currentBase = this.bases[0] ?? null;
      this.currentCreamer = this.creamers[0] ?? null;
      this.currentSyrup = this.syrups[0] ?? null;
    },

    setUser(user: User | null) {
      // Stop listening for the previous user's beverages.
      if (stopListening) {
        stopListening();
        stopListening = null;
      }

      this.user = user;
      this.beverages = [];
      this.currentBeverage = null;

      if (!user) return;

      // Watch only beverages belonging to this user.
      const userQuery = query(
        collection(db, "beverages"),
        where("userId", "==", user.uid)
      );

      stopListening = onSnapshot(
        userQuery,
        (snapshot) => {
          const selectedId = this.currentBeverage?.id;

          this.beverages = snapshot.docs.map((doc) => ({
            ...(doc.data() as BeverageType),
            id: doc.id,
          }));

          this.currentBeverage =
            this.beverages.find((b) => b.id === selectedId) ??
            this.beverages[0] ??
            null;
        },
        (error) => {
          console.error("Error loading beverages:", error);
        }
      );
    },

    
async makeBeverage() {
  if (!this.user) {
    return "No user logged in, please sign in first.";
  }

  const name = this.currentName.trim();

  if (
    !name ||
    !this.currentTemp ||
    !this.currentBase ||
    !this.currentCreamer ||
    !this.currentSyrup
  ) {
    return "Please complete all beverage options and the name before making a beverage.";
  }

  const beverageRef = doc(collection(db, "beverages"));

  const newBeverage: BeverageType = {
    id: beverageRef.id,
    userId: this.user.uid,
    name,
    temp: this.currentTemp,
    base: this.currentBase,
    creamer: this.currentCreamer,
    syrup: this.currentSyrup,
  };

  try {
    await setDoc(beverageRef, newBeverage);

    this.currentName = "";
    this.currentBeverage = newBeverage;

    if (!this.beverages.some((b) => b.id === newBeverage.id)) {
      this.beverages.push(newBeverage);
    }

    return `Beverage ${name} made successfully!`;
  } catch (error) {
    console.error("Error saving beverage:", error);
    return "Could not save beverage. Please try again.";
  }
},


    
showBeverage(beverage: BeverageType) {
  this.currentBeverage = beverage;
  this.currentTemp = beverage.temp;
  this.currentBase = beverage.base;
  this.currentCreamer = beverage.creamer;
  this.currentSyrup = beverage.syrup;
},

  },
});
