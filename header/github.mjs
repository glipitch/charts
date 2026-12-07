import { loadSvg } from "../utilities.mjs?v=f8702f6ed390";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=f8702f6ed390");
github?.addEventListener("click", event => event.stopPropagation());
