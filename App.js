import { I18nManager } from "react-native";

// Configure native RTL once, at the application entry point.
// Do not combine this with per-screen row-reversal hacks.
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export { default } from "./src/v2/App";
