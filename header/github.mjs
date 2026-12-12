import { loadSvg } from "../utilities.mjs?v=cd5831e08f13";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=cd5831e08f13");
github?.addEventListener("click", event => event.stopPropagation());
