import { loadSvg } from "../utilities.mjs?v=dd9dddf72b2d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=dd9dddf72b2d");
github?.addEventListener("click", event => event.stopPropagation());
