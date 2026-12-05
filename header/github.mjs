import { loadSvg } from "../utilities.mjs?v=8385a0702814";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=8385a0702814");
github?.addEventListener("click", event => event.stopPropagation());
