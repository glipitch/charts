import { loadSvg } from "../utilities.mjs?v=1f1ddc5a73f2";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=1f1ddc5a73f2");
github?.addEventListener("click", event => event.stopPropagation());
