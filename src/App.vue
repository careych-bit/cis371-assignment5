<template>
  <div>

<div v-if="!beverageStore.user">
  <button @click="withGoogle">
    Sign in with Google
  </button>
</div>

<div v-else>
  <p>
    Signed in as:
    {{ beverageStore.user.displayName || beverageStore.user.email }}
  </p>
  <button @click="signOutUser">
    Sign out
  </button>
</div>

<p v-if="authMessage" role="alert">
  {{ authMessage }}
</p>

    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>
    <input
  type="text"
  placeholder="Beverage Name"
  v-model="beverageStore.currentName"
/>
    <button
  :disabled="!beverageStore.user"
  @click="makeBeverage"
>
  🍺 Make Beverage
</button>

<p v-if="saveMessage" role="status">
  {{ saveMessage }}
</p>
  </div>
  
<div
  v-if="beverageStore.user && beverageStore.beverages.length > 0"
  id="beverage-container"
  style="margin-top: 20px"
>
  <h3>Saved Beverages</h3>

  <label
    v-for="beverage in beverageStore.beverages"
    :key="beverage.id"
    style="display: block"
  >
    <input
      type="radio"
      name="saved-beverage"
      :checked="beverageStore.currentBeverage?.id === beverage.id"
      @change="beverageStore.showBeverage(beverage)"
    />
    {{ beverage.name }}
  </label>
</div>

</template>


<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "./firebase";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";

const beverageStore = useBeverageStore();
const authMessage = ref("");
const saveMessage = ref("");

async function makeBeverage() {
  saveMessage.value = await beverageStore.makeBeverage();
}

async function withGoogle() {
  authMessage.value = "";

  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (error) {
    authMessage.value =
      error instanceof Error ? error.message : "Sign-in failed.";
  }
}

async function signOutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    authMessage.value =
      error instanceof Error ? error.message : "Sign-out failed.";
  }
}

let stopAuthListener: (() => void) | null = null;

onMounted(() => {
  stopAuthListener = onAuthStateChanged(auth, (user) => {
    beverageStore.setUser(user);
  });
});

onUnmounted(() => {
  stopAuthListener?.();
});
</script>


<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>
