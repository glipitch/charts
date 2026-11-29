import { loadSvg } from "../utilities.mjs?v=77be5bd86eef";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=77be5bd86eef");
github?.addEventListener("click", event => event.stopPropagation());
