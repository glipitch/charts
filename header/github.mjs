import { loadSvg } from "../utilities.mjs?v=c373183c0509";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=c373183c0509");
github?.addEventListener("click", event => event.stopPropagation());
