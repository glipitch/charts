import { loadSvg } from "../utilities.mjs?v=b624e006e4fd";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=b624e006e4fd");
github?.addEventListener("click", event => event.stopPropagation());
