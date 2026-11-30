import { loadSvg } from "../utilities.mjs?v=65134ec37619";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=65134ec37619");
github?.addEventListener("click", event => event.stopPropagation());
