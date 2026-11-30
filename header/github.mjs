import { loadSvg } from "../utilities.mjs?v=0b96d036a23b";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=0b96d036a23b");
github?.addEventListener("click", event => event.stopPropagation());
