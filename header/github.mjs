import { loadSvg } from "../utilities.mjs?v=243a7ad1ed5b";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=243a7ad1ed5b");
github?.addEventListener("click", event => event.stopPropagation());
