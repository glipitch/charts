import { loadSvg } from "../utilities.mjs?v=a112f9aa13dc";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=a112f9aa13dc");
github?.addEventListener("click", event => event.stopPropagation());
