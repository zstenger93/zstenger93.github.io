import { createApp } from "vue";
import { createOnyx } from "sit-onyx";
import "sit-onyx/style.css";
import App from "./App.vue";
import "./index.css";

createApp(App).use(createOnyx()).mount("#root");
