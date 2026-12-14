import { loadSvg } from "../utilities.mjs?v=fcd43ff19034";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=fcd43ff19034");
github?.addEventListener("click", event => event.stopPropagation());
