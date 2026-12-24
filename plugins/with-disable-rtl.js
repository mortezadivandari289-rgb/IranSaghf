const { withMainApplication } = require("@expo/config-plugins");

module.exports = function withDisableNativeRTL(config) {
  return withMainApplication(config, (config) => {
    let source = config.modResults.contents;
    const importName = "com.facebook.react.modules.i18nmanager.I18nUtil";
    if (!source.includes(importName)) {
      source = source.replace(/^(package [^\\n]+\\n)/m, "$1\\nimport " + importName + "\\n");
    }
    const marker = "super.onCreate()";
    if (!source.includes(marker)) {
      throw new Error("with-disable-rtl: MainApplication onCreate() marker not found");
    }
    if (!source.includes("I18nUtil.getInstance().allowRTL(this, false)")) {
      source = source.replace(marker, marker + "\\n    I18nUtil.getInstance().allowRTL(this, false)\\n    I18nUtil.getInstance().forceRTL(this, false)");
    }
    config.modResults.contents = source;
    return config;
  });
};
