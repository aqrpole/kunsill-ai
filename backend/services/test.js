import("../utils/languageDetector.js").then(({ detectLanguage }) => {
  const samples = [
    "Broken streetlight outside Triq il-Kbira, please fix it.",
    "Bonġu, il-bozza fit-triq ma taħdimx ilbieraħ.",
    "Ghandna problema biz-zibel fit-triq, grazzi hafna.",
    "Hi, il-bulky refuse ma ghadhiex illum, thanks."
  ];
  for (const s of samples) console.log(s, "=>", detectLanguage(s));
});
