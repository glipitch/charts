import { loadSvg } from "../utilities.mjs?v=675a0957c59d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=675a0957c59d");
github?.addEventListener("click", event => event.stopPropagation());
