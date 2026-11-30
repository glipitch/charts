import { loadSvg } from "../utilities.mjs?v=8b3733a83b3d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=8b3733a83b3d");
github?.addEventListener("click", event => event.stopPropagation());
