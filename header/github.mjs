import { loadSvg } from "../utilities.mjs?v=9673cf1a1ed3";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=9673cf1a1ed3");
github?.addEventListener("click", event => event.stopPropagation());
