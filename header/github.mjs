import { loadSvg } from "../utilities.mjs?v=62675f780f88";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=62675f780f88");
github?.addEventListener("click", event => event.stopPropagation());
