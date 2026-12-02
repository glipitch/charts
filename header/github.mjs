import { loadSvg } from "../utilities.mjs?v=cc1fea98d9de";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=cc1fea98d9de");
github?.addEventListener("click", event => event.stopPropagation());
