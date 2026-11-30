import { loadSvg } from "../utilities.mjs?v=cb6b3a5e1412";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=cb6b3a5e1412");
github?.addEventListener("click", event => event.stopPropagation());
