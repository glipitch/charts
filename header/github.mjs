import { loadSvg } from "../utilities.mjs?v=b4e76d84e7dc";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=b4e76d84e7dc");
github?.addEventListener("click", event => event.stopPropagation());
