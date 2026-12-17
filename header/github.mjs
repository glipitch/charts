import { loadSvg } from "../utilities.mjs?v=26d72d6e299a";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=26d72d6e299a");
github?.addEventListener("click", event => event.stopPropagation());
