import { loadSvg } from "../utilities.mjs?v=dc05a3ee0aac";

const github = document.querySelector(".github");
if (github?.querySelector("svg")) loadSvg(".github", "svg/github.svg?v=dc05a3ee0aac");
github?.addEventListener("click", event => event.stopPropagation());
