import { loadSvg } from "../utilities.mjs?v=e2e862c83943";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=e2e862c83943");
github?.addEventListener("click", event => event.stopPropagation());
