import { loadSvg } from "../utilities.mjs?v=af3a39691574";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=af3a39691574");
github?.addEventListener("click", event => event.stopPropagation());
