import { loadSvg } from "../utilities.mjs?v=4fe8a1b47a0c";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=4fe8a1b47a0c");
github?.addEventListener("click", event => event.stopPropagation());
