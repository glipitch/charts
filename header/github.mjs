import { loadSvg } from "../utilities.mjs?v=d8139afc5ed0";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=d8139afc5ed0");
github?.addEventListener("click", event => event.stopPropagation());
