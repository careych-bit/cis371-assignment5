
import { createApp } from "vue";
import "./styles/mug.scss";
import { createPinia } from "pinia";
import piniaPluginPersistedState from "pinia-plugin-persistedstate";
import { useBeverageStore } from "./stores/beverageStore";
import App from "./App.vue";

const pinia = createPinia();
pinia.use(piniaPluginPersistedState);

async function startApp() {
  const beverageStore = useBeverageStore(pinia);

  await beverageStore.init();

  createApp(App).use(pinia).mount("#app");
}

startApp().catch((error) => {
  console.error("Failed to load ingredients:", error);
});
