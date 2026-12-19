import { loadSvg } from "../utilities.mjs?v=8f46e5ed07bb";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=8f46e5ed07bb");
github?.addEventListener("click", event => event.stopPropagation());
