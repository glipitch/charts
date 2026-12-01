import { loadSvg } from "../utilities.mjs?v=cb4b59a3469d";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=cb4b59a3469d");
github?.addEventListener("click", event => event.stopPropagation());
