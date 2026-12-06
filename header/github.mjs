import { loadSvg } from "../utilities.mjs?v=e652215f48d2";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=e652215f48d2");
github?.addEventListener("click", event => event.stopPropagation());
